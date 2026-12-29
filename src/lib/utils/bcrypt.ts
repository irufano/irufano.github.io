import bcrypt from 'bcryptjs';

/** bcrypt ignores everything in a password after this many bytes. */
export const BCRYPT_MAX_BYTES = 72;

export function readBcryptCost(hash: string): number | null {
	const match = hash.match(/^\$2[aby]\$(\d{2})\$[./A-Za-z0-9]{53}$/);
	const cost = Number(match?.[1]);
	return cost >= 4 && cost <= 31 ? cost : null;
}

export function hashPassword(password: string, cost: number): Promise<string> {
	return bcrypt.hash(password, cost);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
	return bcrypt.compare(password, hash);
}
