import { base64ToBytes } from './bytes';
import { parseCertificate, PemError, readPem } from './certificate';

export type DecodedJwt = {
	header: Record<string, unknown>;
	payload: Record<string, unknown>;
	signature: string;
};

export type JwtResult = ({ ok: true } & DecodedJwt) | { ok: false; error: string };

function parseObject(segment: string): Record<string, unknown> {
	const value = JSON.parse(new TextDecoder().decode(base64ToBytes(segment)));
	if (typeof value !== 'object' || value === null) throw new Error('not an object');
	return value;
}

export function decodeJwt(token: string): JwtResult {
	const parts = token.trim().split('.');
	if (parts.length !== 3) {
		return { ok: false, error: 'A JWT has three dot-separated parts (header.payload.signature).' };
	}
	try {
		return {
			ok: true,
			header: parseObject(parts[0]),
			payload: parseObject(parts[1]),
			signature: parts[2]
		};
	} catch {
		return { ok: false, error: "Could not decode this token - check that it's a valid JWT." };
	}
}

type Algorithm = {
	kty: string;
	key: RsaHashedImportParams | EcKeyImportParams | HmacImportParams | { name: string };
	verify: AlgorithmIdentifier | RsaPssParams | EcdsaParams;
};

const CURVES: Record<string, string> = { '256': 'P-256', '384': 'P-384', '512': 'P-521' };

/** The WebCrypto settings for a JWT "alg", or null when it is not supported. */
function findAlgorithm(alg: string): Algorithm | null {
	if (alg === 'EdDSA' || alg === 'Ed25519') {
		return { kty: 'OKP', key: { name: 'Ed25519' }, verify: { name: 'Ed25519' } };
	}
	const [, family, bits] = alg.match(/^(HS|RS|PS|ES)(256|384|512)$/) ?? [];
	const hash = `SHA-${bits}`;
	switch (family) {
		case 'HS':
			return { kty: 'oct', key: { name: 'HMAC', hash }, verify: { name: 'HMAC' } };
		case 'RS':
			return {
				kty: 'RSA',
				key: { name: 'RSASSA-PKCS1-v1_5', hash },
				verify: { name: 'RSASSA-PKCS1-v1_5' }
			};
		case 'PS':
			return {
				kty: 'RSA',
				key: { name: 'RSA-PSS', hash },
				verify: { name: 'RSA-PSS', saltLength: Number(bits) / 8 }
			};
		case 'ES':
			return {
				kty: 'EC',
				key: { name: 'ECDSA', namedCurve: CURVES[bits] },
				verify: { name: 'ECDSA', hash }
			};
		default:
			return null;
	}
}

export function usesSharedSecret(alg: unknown): boolean {
	return typeof alg === 'string' && alg.startsWith('HS');
}

/** A problem with the key that the person can fix, as opposed to a wrong signature. */
class KeyError extends Error {}

type Jwk = JsonWebKey & { kid?: string };

function pickJwk(text: string, kty: string, kid: unknown): Jwk | null {
	let value: unknown;
	try {
		value = JSON.parse(text);
	} catch {
		return null;
	}
	if (typeof value !== 'object' || value === null) return null;
	const isSet = 'keys' in value && Array.isArray(value.keys);
	const keys = (isSet ? (value as { keys: Jwk[] }).keys : [value as Jwk]).filter(
		(key) => key?.kty === kty
	);
	if (!keys.length) {
		// A shared secret may happen to be JSON; only something with a key type is a JWK.
		if (!isSet && !('kty' in value)) return null;
		throw new KeyError(`No JWK of type ${kty} was found, which this token needs.`);
	}
	if (!isSet) return keys[0];
	const match = keys.find((key) => key.kid === kid) ?? (keys.length === 1 ? keys[0] : undefined);
	if (!match) throw new KeyError(`No key in this set has the token's key id (kid: ${kid ?? 'none'}).`);
	return match;
}

async function importKey(
	text: string,
	algorithm: Algorithm,
	kid: unknown,
	secretIsBase64: boolean
): Promise<CryptoKey> {
	const jwk = pickJwk(text, algorithm.kty, kid);
	if (jwk) {
		// Only the public members: "use", "key_ops" or a private part would make the import fail.
		const { kty, n, e, crv, x, y, k } = jwk;
		const members = Object.entries({ kty, n, e, crv, x, y, k }).filter(([, value]) => value);
		const key = Object.fromEntries(members) as JsonWebKey;
		return crypto.subtle.importKey('jwk', key, algorithm.key, false, ['verify']);
	}

	if (algorithm.kty === 'oct') {
		if (text.includes('-----BEGIN')) {
			throw new KeyError('This token is signed with a shared secret, not with a public key.');
		}
		let secret: Uint8Array<ArrayBuffer>;
		try {
			secret = secretIsBase64 ? base64ToBytes(text) : new TextEncoder().encode(text);
		} catch {
			throw new KeyError('The secret is not valid Base64.');
		}
		return crypto.subtle.importKey('raw', secret, algorithm.key, false, ['verify']);
	}

	const blocks = readPem(text);
	const publicKey = blocks.find((block) => block.type === 'PUBLIC KEY');
	const certificate = blocks.find((block) => block.type === 'CERTIFICATE');
	if (publicKey || certificate) {
		const spki = publicKey?.bytes ?? parseCertificate(certificate!.bytes).spki;
		return crypto.subtle.importKey('spki', spki, algorithm.key, false, ['verify']);
	}
	if (blocks.some((block) => block.type.endsWith('PRIVATE KEY'))) {
		throw new KeyError('This is a private key. Use the matching public key.');
	}
	if (blocks.some((block) => block.type === 'RSA PUBLIC KEY')) {
		throw new KeyError(
			'This key is in PKCS#1 format. Convert it with: openssl rsa -RSAPublicKey_in -in key.pem -pubout'
		);
	}
	throw new KeyError('Paste a public key as PEM (BEGIN PUBLIC KEY), a certificate, a JWK, or a JWKS.');
}

export type JwtVerification = { status: 'valid' | 'invalid' | 'error'; message: string };

/** Checks the signature only; whether the token has expired is a separate question. */
export async function verifyJwt(
	token: string,
	keyText: string,
	secretIsBase64: boolean
): Promise<JwtVerification> {
	const decoded = decodeJwt(token);
	if (!decoded.ok) return { status: 'error', message: decoded.error };

	const { alg, kid } = decoded.header;
	if (typeof alg !== 'string' || alg.toLowerCase() === 'none') {
		return { status: 'invalid', message: 'This token is not signed, so anyone could have written it.' };
	}
	const algorithm = findAlgorithm(alg);
	if (!algorithm) return { status: 'error', message: `The algorithm ${alg} is not supported.` };

	// Spaces can be part of a shared secret, but never of the other key formats.
	const text = algorithm.kty === 'oct' ? keyText : keyText.trim();
	let key: CryptoKey;
	try {
		key = await importKey(text, algorithm, kid, secretIsBase64);
	} catch (error) {
		if (error instanceof KeyError || error instanceof PemError) return { status: 'error', message: error.message };
		if (error instanceof DOMException && error.name === 'NotSupportedError') {
			return { status: 'error', message: `This browser cannot verify ${alg} signatures.` };
		}
		return { status: 'error', message: `This key cannot be used to verify ${alg} signatures.` };
	}

	const [header, payload, signature] = token.trim().split('.');
	try {
		const valid = await crypto.subtle.verify(
			algorithm.verify,
			key,
			base64ToBytes(signature),
			new TextEncoder().encode(`${header}.${payload}`)
		);
		return valid
			? { status: 'valid', message: `Signature is valid (${alg}).` }
			: { status: 'invalid', message: `Signature does not match this key (${alg}).` };
	} catch {
		return { status: 'invalid', message: 'The signature part of the token is malformed.' };
	}
}
