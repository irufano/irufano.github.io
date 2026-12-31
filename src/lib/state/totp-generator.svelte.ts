import { DEFAULT_TOTP_OPTIONS } from '#lib/utils/totp.ts';

/** Options only: the secret is not kept after leaving the page. */
export const totpGeneratorState = $state({ ...DEFAULT_TOTP_OPTIONS });
