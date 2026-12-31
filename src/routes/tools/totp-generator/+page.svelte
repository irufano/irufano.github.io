<script lang="ts">
	import Select from '#lib/components/Select.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const title = 'TOTP Generator - Tools - irufano';
	const description = 'Generate time-based 2FA codes from a secret or otpauth link to test a login.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import LocalOnlyNote from '#lib/components/LocalOnlyNote.svelte';
	import SecretInput from '#lib/components/SecretInput.svelte';
	import { totpGeneratorState as options } from '#lib/state/totp-generator.svelte.ts';
	import { bytesToBase32 } from '#lib/utils/bytes.ts';
	import { randomBytes } from '#lib/utils/random.ts';
	import { importTotpSecret, parseTotpUri, TOTP_ALGORITHMS, totpCode } from '#lib/utils/totp.ts';

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const fieldClass =
		'mt-2 block h-9 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg focus:border-accent focus:outline-none';
	const selectClass = fieldClass.replace('mt-2 ', '');

	let secret = $state('');
	let account = $state('');
	let codes = $state<{ current: string; next: string } | null>(null);
	let error = $state('');
	let now = $state(Date.now());

	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 250);
		return () => clearInterval(timer);
	});

	const validPeriod = $derived(Number.isInteger(options.period) && options.period > 0);
	const seconds = $derived(Math.floor(now / 1000));
	const step = $derived(validPeriod ? Math.floor(seconds / options.period) : 0);
	const remaining = $derived(validPeriod ? options.period - (seconds % options.period) : 0);

	$effect(() => {
		const { algorithm, digits } = options;
		const text = secret;
		const currentStep = step;
		if (!text.trim() || !validPeriod) {
			codes = null;
			error = validPeriod ? '' : 'The period must be a whole number of seconds.';
			return;
		}

		let stale = false;
		(async () => {
			try {
				const key = await importTotpSecret(text, algorithm);
				const [current, next] = await Promise.all([
					totpCode(key, currentStep, digits),
					totpCode(key, currentStep + 1, digits)
				]);
				if (stale) return;
				codes = { current, next };
				error = '';
			} catch (reason) {
				if (stale) return;
				codes = null;
				error = (reason as Error).message;
			}
		})();
		return () => {
			stale = true;
		};
	});

	/** Accepts a plain secret or an otpauth:// link, which also sets the options. */
	function setSecret(text: string) {
		account = '';
		if (!/^\s*otpauth:/i.test(text)) {
			secret = text.trim();
			return;
		}
		try {
			const uri = parseTotpUri(text);
			Object.assign(options, uri.options);
			secret = uri.secret;
			account = uri.account;
		} catch {
			// Half-typed or broken links stay in the field; the message below explains why.
			secret = text.trim();
		}
	}

	const linkError = $derived.by(() => {
		if (!/^\s*otpauth:/i.test(secret)) return '';
		try {
			parseTotpUri(secret);
			return '';
		} catch (reason) {
			return (reason as Error).message;
		}
	});
	const message = $derived(linkError || error);

	const grouped = (code: string) => code.replace(/^(.{3,4}?)(?=(?:.{3}|.{4})$)/, '$1 ');
</script>

<Seo {title} {description} path="/tools/totp-generator" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">TOTP Generator</h1>

	<div class="grid flex-1 grid-cols-1 content-start gap-6 lg:grid-cols-2">
		<div class="min-w-0">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="totp-secret" class={labelClass}>Secret or otpauth link</label>
				<div class="flex items-center gap-1">
					<ToolButton onclick={() => setSecret(bytesToBase32(randomBytes(20)))}>
						<RefreshCw class="h-3.5 w-3.5" />
						Random
					</ToolButton>
					<PasteButton onpaste={setSecret} />
					<ToolButton onclick={() => setSecret('')} disabled={!secret}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<SecretInput
				id="totp-secret"
				name="secret"
				bind:value={() => secret, setSecret}
				placeholder="JBSWY3DPEHPK3PXP or otpauth://totp/..."
				aria-invalid={Boolean(message)}
				aria-describedby="totp-status"
			/>
			<div id="totp-status" class="mt-2 min-h-4 text-xs" role="status">
				{#if message}
					<p class="flex items-start gap-1.5 text-red-400">
						<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{message}
					</p>
				{:else if account}
					<p class="font-mono wrap-anywhere text-fg-muted">
						Account: <span class="text-fg">{account}</span>
					</p>
				{:else}
					<p class="text-fg-muted">A link from a 2FA QR code also sets the options below.</p>
				{/if}
			</div>

			<div class="mt-4 grid grid-cols-3 gap-4">
				<div>
					<label for="totp-algorithm" class={labelClass}>Algorithm</label>
					<Select id="totp-algorithm" bind:value={options.algorithm} wrapperClass="mt-2" class={selectClass}>
						{#each TOTP_ALGORITHMS as algorithm (algorithm)}
							<option value={algorithm}>{algorithm}</option>
						{/each}
					</Select>
				</div>
				<div>
					<label for="totp-digits" class={labelClass}>Digits</label>
					<Select id="totp-digits" bind:value={options.digits} wrapperClass="mt-2" class={selectClass}>
						{#each [6, 7, 8] as digits (digits)}
							<option value={digits}>{digits}</option>
						{/each}
					</Select>
				</div>
				<div>
					<label for="totp-period" class={labelClass}>Period (s)</label>
					<input
						id="totp-period"
						type="number"
						min="1"
						bind:value={options.period}
						class={fieldClass}
					/>
				</div>
			</div>
			<p class="mt-2 text-xs text-fg-muted">
				Most services use SHA-1, 6 digits, and 30 seconds. Many authenticator apps ignore other
				settings.
			</p>
		</div>

		<div class="min-w-0">
			{#if codes}
				<div class="flex items-center justify-between gap-2">
					<h2 class={labelClass}>Current code</h2>
					<CopyButton text={codes.current} label="Copy current code" />
				</div>
				<div class="mt-2 border border-border bg-bg-alt p-6 text-center">
					<p class="font-mono text-4xl font-bold tracking-wider text-accent sm:text-5xl">
						{grouped(codes.current)}
					</p>
					<div class="mt-6 h-1 bg-border" aria-hidden="true">
						<div class="h-full bg-accent" style:width={`${(remaining / options.period) * 100}%`}></div>
					</div>
					<div class="mt-3 flex justify-between gap-2 font-mono text-xs text-fg-muted">
						<p>Changes in <span class="font-bold text-fg">{remaining}s</span></p>
						<p>Next: <span class="font-bold text-fg">{grouped(codes.next)}</span></p>
					</div>
				</div>
			{:else}
				<div
					class="flex h-full min-h-64 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
				>
					The current code will appear here.
				</div>
			{/if}
		</div>
	</div>

	<LocalOnlyNote />
</section>
