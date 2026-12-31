<script lang="ts">
	import Select from '#lib/components/Select.svelte';
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Bcrypt Hash & Verify - Tools - irufano';
	const description = 'Hash a password with bcrypt, or check whether a password matches a hash.';

	import Lock from '@lucide/svelte/icons/lock';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import CopyButton from '#lib/components/CopyButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import LocalOnlyNote from '#lib/components/LocalOnlyNote.svelte';
	import SecretInput from '#lib/components/SecretInput.svelte';
	import { bcryptState } from '#lib/state/bcrypt.svelte.ts';
	import {
		BCRYPT_MAX_BYTES,
		hashPassword,
		readBcryptCost,
		verifyPassword
	} from '#lib/utils/bcrypt.ts';

	/** Every step doubles the time; past this, the browser would be busy for many seconds. */
	const MAX_COST = 16;
	const COSTS = Array.from({ length: MAX_COST - 3 }, (_, i) => i + 4);

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';
	const primaryClass =
		'mt-4 flex cursor-pointer items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-xs tracking-wide text-bg uppercase transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40';

	let password = $state('');
	let hashing = $state(false);
	let hashed = $state<{ password: string; cost: number; hash: string } | null>(null);

	let candidate = $state('');
	let hashInput = $state('');
	let verifying = $state(false);
	let verified = $state<{ password: string; hash: string; matches: boolean } | null>(null);

	// A result is shown only while it still belongs to what is in the fields.
	const hash = $derived(
		hashed?.password === password && hashed.cost === bcryptState.cost ? hashed.hash : ''
	);
	const verdict = $derived(
		verified?.password === candidate && verified.hash === hashInput.trim() ? verified : null
	);
	const hashCost = $derived(readBcryptCost(hashInput.trim()));
	const hashProblem = $derived.by(() => {
		if (!hashInput.trim()) return '';
		if (hashCost === null) return 'This is not a bcrypt hash. It has 60 characters, starting with $2b$.';
		if (hashCost > MAX_COST) return `Cost ${hashCost} takes too long to check in a browser.`;
		return '';
	});

	const isTruncated = (text: string) => new TextEncoder().encode(text).length > BCRYPT_MAX_BYTES;

	async function runHash() {
		const input = { password, cost: bcryptState.cost };
		hashing = true;
		try {
			hashed = { ...input, hash: await hashPassword(input.password, input.cost) };
		} finally {
			hashing = false;
		}
	}

	async function runVerify() {
		const input = { password: candidate, hash: hashInput.trim() };
		verifying = true;
		try {
			verified = { ...input, matches: await verifyPassword(input.password, input.hash) };
		} finally {
			verifying = false;
		}
	}
</script>

<Seo {title} {description} path="/tools/bcrypt" />

{#snippet truncatedWarning()}
	<p class="mt-2 flex items-start gap-1.5 text-xs text-yellow-500">
		<TriangleAlert class="mt-0.5 h-3.5 w-3.5 shrink-0" />
		bcrypt only uses the first {BCRYPT_MAX_BYTES} bytes of this password and ignores the rest.
	</p>
{/snippet}

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Bcrypt Hash & Verify</h1>

	<div class="grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-2">
		<!-- Hash -->
		<form
			class="min-w-0"
			onsubmit={(e) => {
				e.preventDefault();
				runHash();
			}}
		>
			<h2 class="font-mono text-base font-bold text-fg">Hash a password</h2>
			<label for="bcrypt-password" class={`mt-4 block ${labelClass}`}>Password</label>
			<SecretInput
				id="bcrypt-password"
				name="password"
				bind:value={password}
				placeholder="Password to hash..."
			/>
			{#if isTruncated(password)}{@render truncatedWarning()}{/if}

			<label for="bcrypt-cost" class={`mt-4 block ${labelClass}`}>Cost</label>
			<Select
				id="bcrypt-cost"
				bind:value={bcryptState.cost}
				wrapperClass="mt-2"
				class="block h-11 w-full rounded-none border border-border bg-bg-alt pl-3 font-mono text-sm text-fg focus:border-accent focus:outline-none"
			>
				{#each COSTS as cost (cost)}
					<option value={cost}>{cost} ({(2 ** cost).toLocaleString('en-US')} rounds)</option>
				{/each}
			</Select>
			<p class="mt-2 text-xs text-fg-muted">
				Each step up doubles the time, for you and for an attacker. Use at least 10.
			</p>

			<button type="submit" disabled={!password || hashing} class={primaryClass}>
				<Lock class="h-3.5 w-3.5" />
				{hashing ? 'Hashing...' : 'Hash'}
			</button>

			{#if hash}
				<div class="mt-6 flex items-center justify-between gap-2">
					<h3 class={labelClass}>Hash</h3>
					<CopyButton text={hash} label="Copy hash" />
				</div>
				<p class="mt-2 border border-border bg-bg-alt p-3 font-mono text-sm break-all text-fg">
					{hash}
				</p>
			{/if}
		</form>

		<!-- Verify -->
		<form
			class="min-w-0"
			onsubmit={(e) => {
				e.preventDefault();
				runVerify();
			}}
		>
			<h2 class="font-mono text-base font-bold text-fg">Verify a password</h2>
			<label for="bcrypt-candidate" class={`mt-4 block ${labelClass}`}>Password</label>
			<SecretInput
				id="bcrypt-candidate"
				name="password to verify"
				bind:value={candidate}
				placeholder="Password to check..."
			/>
			{#if isTruncated(candidate)}{@render truncatedWarning()}{/if}

			<div class="mt-4 flex items-end justify-between gap-2">
				<label for="bcrypt-hash" class={labelClass}>Hash</label>
				<PasteButton onpaste={(text) => (hashInput = text.trim())} />
			</div>
			<input
				id="bcrypt-hash"
				bind:value={hashInput}
				placeholder="$2b$12$..."
				spellcheck="false"
				autocomplete="off"
				aria-invalid={Boolean(hashProblem)}
				aria-describedby="bcrypt-hash-status"
				class="mt-2 block h-11 w-full rounded-none border border-border bg-bg-alt px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			/>
			<p
				id="bcrypt-hash-status"
				class={`mt-2 min-h-4 text-xs ${hashProblem ? 'text-red-400' : 'text-fg-muted'}`}
			>
				{hashProblem || (hashCost ? `Cost ${hashCost}` : '')}
			</p>

			<button
				type="submit"
				disabled={!candidate || !hashInput.trim() || Boolean(hashProblem) || verifying}
				class={primaryClass}
			>
				<ShieldCheck class="h-3.5 w-3.5" />
				{verifying ? 'Verifying...' : 'Verify'}
			</button>

			<div role="status">
				{#if verdict}
					<p
						class={`mt-6 flex items-center gap-2 border p-3 text-sm ${
							verdict.matches
								? 'border-green-400/50 text-green-400'
								: 'border-red-400/50 text-red-400'
						}`}
					>
						{#if verdict.matches}
							<CircleCheck class="h-4 w-4 shrink-0" />
							The password matches this hash.
						{:else}
							<CircleX class="h-4 w-4 shrink-0" />
							The password does not match this hash.
						{/if}
					</p>
				{/if}
			</div>
		</form>
	</div>

	<LocalOnlyNote />
</section>
