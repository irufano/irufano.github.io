import { base64ToBytes, bytesToBase64, bytesToHex } from './bytes';

/** One DER element: its tag, its content, and all of its bytes including the header. */
type Der = { tag: number; content: Uint8Array<ArrayBuffer>; raw: Uint8Array<ArrayBuffer> };

function readDer(bytes: Uint8Array<ArrayBuffer>, start = 0): Der {
	let at = start;
	const next = () => {
		if (at >= bytes.length) throw new Error('unexpected end of data');
		return bytes[at++];
	};
	const tag = next();
	if ((tag & 0x1f) === 0x1f) throw new Error('unsupported tag');
	let length = next();
	if (length & 0x80) {
		const size = length & 0x7f;
		if (size === 0 || size > 4) throw new Error('unsupported length');
		length = 0;
		for (let i = 0; i < size; i++) length = length * 256 + next();
	}
	if (at + length > bytes.length) throw new Error('unexpected end of data');
	return { tag, content: bytes.subarray(at, at + length), raw: bytes.subarray(start, at + length) };
}

function children(node: Der): Der[] {
	const nodes: Der[] = [];
	for (let at = 0; at < node.content.length; ) {
		const child = readDer(node.content, at);
		nodes.push(child);
		at += child.raw.length;
	}
	return nodes;
}

function readOid({ content }: Der): string {
	const arcs: bigint[] = [];
	let value = 0n;
	for (const byte of content) {
		value = (value << 7n) | BigInt(byte & 0x7f);
		if (byte & 0x80) continue;
		if (arcs.length) arcs.push(value);
		else {
			const first = value < 80n ? value / 40n : 2n;
			arcs.push(first, value - first * 40n);
		}
		value = 0n;
	}
	return arcs.join('.');
}

function readString({ tag, content }: Der): string {
	if (tag === 0x1e) return new TextDecoder('utf-16be').decode(content);
	if (tag === 0x14) return new TextDecoder('latin1').decode(content);
	return new TextDecoder().decode(content);
}

function readTime(node: Der): number {
	const text = readString(node);
	const [, year, month, day, hour, minute, second = '00'] =
		text.match(/^(\d{2}|\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z$/) ?? [];
	if (!year) throw new Error('unsupported date');
	const full = year.length === 4 ? year : (Number(year) < 50 ? '20' : '19') + year;
	return Date.parse(`${full}-${month}-${day}T${hour}:${minute}:${second}Z`);
}

const NAME_FIELDS: Record<string, string> = {
	'2.5.4.3': 'CN',
	'2.5.4.4': 'SN',
	'2.5.4.5': 'serialNumber',
	'2.5.4.6': 'C',
	'2.5.4.7': 'L',
	'2.5.4.8': 'ST',
	'2.5.4.9': 'street',
	'2.5.4.10': 'O',
	'2.5.4.11': 'OU',
	'2.5.4.15': 'businessCategory',
	'2.5.4.42': 'GN',
	'2.5.4.97': 'organizationIdentifier',
	'1.2.840.113549.1.9.1': 'emailAddress',
	'0.9.2342.19200300.100.1.25': 'DC'
};

const ALGORITHMS: Record<string, string> = {
	'1.2.840.113549.1.1.1': 'RSA',
	'1.2.840.113549.1.1.4': 'RSA with MD5',
	'1.2.840.113549.1.1.5': 'RSA with SHA-1',
	'1.2.840.113549.1.1.10': 'RSA-PSS',
	'1.2.840.113549.1.1.11': 'RSA with SHA-256',
	'1.2.840.113549.1.1.12': 'RSA with SHA-384',
	'1.2.840.113549.1.1.13': 'RSA with SHA-512',
	'1.2.840.10045.2.1': 'EC',
	'1.2.840.10045.4.1': 'ECDSA with SHA-1',
	'1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
	'1.2.840.10045.4.3.3': 'ECDSA with SHA-384',
	'1.2.840.10045.4.3.4': 'ECDSA with SHA-512',
	'1.2.840.10045.3.1.7': 'P-256',
	'1.3.132.0.34': 'P-384',
	'1.3.132.0.35': 'P-521',
	'1.3.132.0.10': 'secp256k1',
	'1.3.101.112': 'Ed25519',
	'1.3.101.113': 'Ed448',
	'2.16.840.1.101.3.4.3.17': 'ML-DSA-44',
	'2.16.840.1.101.3.4.3.18': 'ML-DSA-65',
	'2.16.840.1.101.3.4.3.19': 'ML-DSA-87'
};

const KEY_USAGES = [
	'Digital signature',
	'Non-repudiation',
	'Key encipherment',
	'Data encipherment',
	'Key agreement',
	'Certificate signing',
	'CRL signing',
	'Encipher only',
	'Decipher only'
];

const EXTENDED_KEY_USAGES: Record<string, string> = {
	'2.5.29.37.0': 'Any',
	'1.3.6.1.5.5.7.3.1': 'TLS server',
	'1.3.6.1.5.5.7.3.2': 'TLS client',
	'1.3.6.1.5.5.7.3.3': 'Code signing',
	'1.3.6.1.5.5.7.3.4': 'Email protection',
	'1.3.6.1.5.5.7.3.8': 'Time stamping',
	'1.3.6.1.5.5.7.3.9': 'OCSP signing'
};

/** Names an OID, or shows the OID itself when it is not in the table. */
function nameOid(node: Der, names: Record<string, string>): string {
	const oid = readOid(node);
	return names[oid] ?? oid;
}

function readName(node: Der): string {
	return children(node)
		.map((set) =>
			children(set)
				.map((attribute) => {
					const [type, value] = children(attribute);
					return `${nameOid(type, NAME_FIELDS)}=${readString(value)}`;
				})
				.join(' + ')
		)
		.join(', ');
}

function readPublicKey(node: Der): string {
	const [algorithm, key] = children(node);
	const [type, parameters] = children(algorithm);
	const name = nameOid(type, ALGORITHMS);
	if (name === 'RSA') {
		const [modulus] = children(readDer(key.content, 1));
		const digits = bytesToHex(modulus.content).replace(/^0+/, '');
		const bits = (digits.length - 1) * 4 + parseInt(digits[0], 16).toString(2).length;
		return `RSA, ${bits} bits`;
	}
	if (name === 'EC' && parameters?.tag === 0x06) return `EC, ${nameOid(parameters, ALGORITHMS)}`;
	return name;
}

function readIp(bytes: Uint8Array): string {
	if (bytes.length === 4) return bytes.join('.');
	const groups = bytesToHex(bytes).match(/.{4}/g)?.join(':') ?? '';
	return URL.parse(`http://[${groups}]`)?.hostname.slice(1, -1) ?? bytesToHex(bytes);
}

function readAlternativeName(node: Der): string {
	switch (node.tag) {
		case 0x81:
			return `email:${readString(node)}`;
		case 0x82:
			return readString(node);
		case 0x86:
			return readString(node);
		case 0x87:
			return readIp(node.content);
		case 0xa4:
			return readName(readDer(node.content));
		default:
			return 'other name';
	}
}

function readKeyUsage({ content }: Der): string[] {
	return KEY_USAGES.filter((_, i) => (content[1 + (i >> 3)] ?? 0) & (0x80 >> (i & 7)));
}

export type Certificate = {
	subject: string;
	issuer: string;
	selfIssued: boolean;
	notBefore: number;
	notAfter: number;
	alternativeNames: string[];
	serial: string;
	publicKey: string;
	signature: string;
	isCa: boolean;
	keyUsage: string[];
	extendedKeyUsage: string[];
	/** The key as a SubjectPublicKeyInfo structure, the form that WebCrypto imports. */
	spki: Uint8Array<ArrayBuffer>;
	der: Uint8Array<ArrayBuffer>;
};

export function parseCertificate(der: Uint8Array<ArrayBuffer>): Certificate {
	const root = readDer(der);
	const [body, signatureAlgorithm] = children(root);
	const fields = children(body);
	if (fields[0]?.tag === 0xa0) fields.shift(); // the version, left out in v1 certificates
	const [serial, , issuer, validity, subject, spki, ...rest] = fields;
	const [notBefore, notAfter] = children(validity);

	const extensions = new Map<string, Der>();
	const wrapper = rest.find((node) => node.tag === 0xa3);
	if (wrapper) {
		for (const extension of children(readDer(wrapper.content))) {
			const parts = children(extension);
			extensions.set(readOid(parts[0]), readDer(parts[parts.length - 1].content));
		}
	}
	const names = extensions.get('2.5.29.17');
	const constraints = extensions.get('2.5.29.19');
	const usage = extensions.get('2.5.29.15');
	const extendedUsage = extensions.get('2.5.29.37');

	return {
		subject: readName(subject),
		issuer: readName(issuer),
		selfIssued: bytesToHex(subject.raw) === bytesToHex(issuer.raw),
		notBefore: readTime(notBefore),
		notAfter: readTime(notAfter),
		alternativeNames: names ? children(names).map(readAlternativeName) : [],
		serial: bytesToHex(serial.content, ':'),
		publicKey: readPublicKey(spki),
		signature: nameOid(children(signatureAlgorithm)[0], ALGORITHMS),
		isCa: constraints
			? children(constraints).some((node) => node.tag === 0x01 && node.content[0] !== 0)
			: false,
		keyUsage: usage ? readKeyUsage(usage) : [],
		extendedKeyUsage: extendedUsage
			? children(extendedUsage).map((node) => nameOid(node, EXTENDED_KEY_USAGES))
			: [],
		spki: spki.raw,
		der: root.raw
	};
}

/** An error whose message is written for the person, unlike those of the engine or the reader. */
export class PemError extends Error {}

export type PemBlock = { type: string; bytes: Uint8Array<ArrayBuffer> };

/** Reads every PEM block. Accepts text copied from JSON or .env files, where line ends are "\n". */
export function readPem(text: string): PemBlock[] {
	const matches = text
		.replace(/\\r|\\n/g, '\n')
		.matchAll(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g);
	return Array.from(matches, ([, type, body]) => {
		try {
			return { type, bytes: base64ToBytes(body) };
		} catch {
			throw new PemError(`The ${type.toLowerCase()} block is not valid Base64.`);
		}
	});
}

export function toPem(type: string, bytes: Uint8Array): string {
	const lines = bytesToBase64(bytes).match(/.{1,64}/g) ?? [];
	return [`-----BEGIN ${type}-----`, ...lines, `-----END ${type}-----`].join('\n');
}

export type CertificateResult =
	| { ok: true; certificates: Certificate[]; ignored: string[] }
	| { ok: false; error: string };

/** Reads PEM text with one or more certificates, or the bare Base64 of a single one. */
export function readCertificates(text: string): CertificateResult {
	try {
		const blocks = readPem(text);
		if (!blocks.length) {
			// Every certificate starts with a DER sequence, which is "MI" in Base64.
			if (!/^\s*MI[\w+/=\s-]+$/.test(text)) {
				return { ok: false, error: 'No complete PEM block (BEGIN to END) was found.' };
			}
			blocks.push({ type: 'CERTIFICATE', bytes: base64ToBytes(text) });
		}
		const isCertificate = (type: string) => /^(X509 |TRUSTED )?CERTIFICATE$/.test(type);
		const found = blocks.filter((block) => isCertificate(block.type));
		const ignored = blocks.filter((block) => !isCertificate(block.type)).map((block) => block.type);
		if (!found.length) {
			return { ok: false, error: `No certificate found, only: ${ignored.join(', ').toLowerCase()}.` };
		}
		return { ok: true, certificates: found.map((block) => parseCertificate(block.bytes)), ignored };
	} catch (error) {
		return {
			ok: false,
			error:
				error instanceof PemError
					? error.message
					: 'This is not a valid X.509 certificate, or part of it is missing.'
		};
	}
}
