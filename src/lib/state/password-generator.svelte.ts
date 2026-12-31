import type { PassphraseOptions, PasswordOptions, SecretOptions } from '#lib/utils/password.ts';

export type PasswordKind = 'password' | 'passphrase' | 'secret';

/** Options only: generated passwords are not kept after leaving the page. */
export const passwordGeneratorState = $state({
	kind: 'password' as PasswordKind,
	count: 5,
	password: {
		length: 20,
		sets: { lower: true, upper: true, digits: true, symbols: true },
		avoidLookalikes: false
	} as PasswordOptions,
	passphrase: { words: 6, separator: '-', capitalize: false } as PassphraseOptions,
	secret: { bytes: 32, encoding: 'hex' } as SecretOptions
});
