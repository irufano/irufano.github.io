<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'JWT Decoder - Tools - irufano';
	const description = "Decode a JWT, inspect its claims, and verify its signature.";

	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Clipboard from '@lucide/svelte/icons/clipboard';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import LocalOnlyNote from '#lib/components/LocalOnlyNote.svelte';
	import {
		jwtDecoderState,
		JWT_EXAMPLE,
		JWT_EXAMPLE_SECRET
	} from '#lib/state/jwt-decoder.svelte.ts';
	import {
		decodeJwt,
		usesSharedSecret,
		verifyJwt,
		type JwtResult,
		type JwtVerification
	} from '#lib/utils/jwt.ts';

	let token = $state(jwtDecoderState.token);
	let copiedHeader = $state(false);
	let copiedPayload = $state(false);

	$effect(() => {
		jwtDecoderState.token = token;
	});

	// The key is not kept after leaving the page.
	let key = $state('');
	let secretIsBase64 = $state(false);
	let verification = $state<JwtVerification | null>(null);

	const decoded = $derived.by((): JwtResult => {
		return token.trim() ? decodeJwt(token) : { ok: false, error: '' };
	});
	const sharedSecret = $derived(decoded.ok && usesSharedSecret(decoded.header.alg));
	const unsigned = $derived(decoded.ok && !decoded.signature);

	$effect(() => {
		const input = { token, key, secretIsBase64 };
		// An unsigned token needs no key to be reported as such.
		if (!decoded.ok || (!input.key.trim() && !unsigned)) {
			verification = null;
			return;
		}
		let stale = false;
		verifyJwt(input.token, input.key, input.secretIsBase64).then((result) => {
			if (!stale) verification = result;
		});
		return () => {
			stale = true;
		};
	});

	const headerJson = $derived(decoded.ok ? JSON.stringify(decoded.header, null, 2) : '');
	const payloadJson = $derived(decoded.ok ? JSON.stringify(decoded.payload, null, 2) : '');

	function formatDuration(ms: number): string {
		const totalSeconds = Math.floor(ms / 1000);
		const days = Math.floor(totalSeconds / 86400);
		const hours = Math.floor((totalSeconds % 86400) / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;
		if (days > 0) return `${days}d ${hours}h`;
		if (hours > 0) return `${hours}h ${minutes}m`;
		if (minutes > 0) return `${minutes}m ${seconds}s`;
		return `${seconds}s`;
	}

	function describeClaim(label: string, value: unknown): { label: string; value: string; note?: string } | null {
		if (typeof value !== 'number') return null;
		const date = new Date(value * 1000);
		if (Number.isNaN(date.getTime())) return null;

		let note: string | undefined;
		if (label === 'exp') {
			const diff = date.getTime() - Date.now();
			note = diff > 0 ? `expires in ${formatDuration(diff)}` : `expired ${formatDuration(-diff)} ago`;
		} else if (label === 'nbf' && date.getTime() > Date.now()) {
			note = `not valid for ${formatDuration(date.getTime() - Date.now())}`;
		}

		return { label, value: date.toLocaleString(), note };
	}

	const claims = $derived.by(() => {
		if (!decoded.ok) return [];
		return (['iat', 'nbf', 'exp'] as const)
			.map((key) => describeClaim(key, decoded.payload[key]))
			.filter((c): c is { label: string; value: string; note?: string } => c !== null);
	});

	async function copyJson(kind: 'header' | 'payload') {
		const text = kind === 'header' ? headerJson : payloadJson;
		if (!text) return;
		await navigator.clipboard.writeText(text);
		if (kind === 'header') {
			copiedHeader = true;
			setTimeout(() => (copiedHeader = false), 1500);
		} else {
			copiedPayload = true;
			setTimeout(() => (copiedPayload = false), 1500);
		}
	}

	async function pasteToken() {
		try {
			token = await navigator.clipboard.readText();
		} catch {
			// clipboard read denied or unavailable - ignore
		}
	}

	function loadExample() {
		token = JWT_EXAMPLE;
		key = JWT_EXAMPLE_SECRET;
		secretIsBase64 = false;
	}

	function clearToken() {
		token = '';
	}
</script>

<Seo {title} {description} path="/tools/jwt-decoder" />

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">JWT Decoder</h1>

	<div class="grid flex-1 gap-6 lg:grid-cols-2">
	<div class="grid grid-rows-[auto_1fr_auto]">
		<div class="flex items-center justify-between gap-2">
			<label for="jwt-input" class="font-mono text-xs uppercase tracking-wide text-fg-muted">
				Token
			</label>
			<div class="flex items-center gap-1">
				<button
					onclick={loadExample}
					class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg"
				>
					<Wand2 class="h-3.5 w-3.5" />
					Example
				</button>
				<button
					onclick={pasteToken}
					class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg"
				>
					<Clipboard class="h-3.5 w-3.5" />
					Paste
				</button>
				<button
					onclick={clearToken}
					disabled={!token}
					class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-red-400/50 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg-muted"
				>
					<Trash2 class="h-3.5 w-3.5" />
					Clear
				</button>
			</div>
		</div>

		<textarea
			id="jwt-input"
			bind:value={token}
			placeholder="Paste a JWT here (header.payload.signature)..."
			spellcheck="false"
			class="mt-2 min-h-64 w-full resize-y self-stretch rounded-none border border-border bg-bg-alt p-4 font-mono text-sm break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
		></textarea>

		{#if token.trim() && !decoded.ok}
			<p class="mt-2 flex items-start gap-1.5 text-xs text-red-400">
				<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
				{decoded.error}
			</p>
		{/if}
	</div>

	<div class="min-w-0">
	{#if decoded.ok}
		<div class="space-y-6">
			<div>
				<div class="flex items-center justify-between gap-2">
					<p class="font-mono text-xs uppercase tracking-wide text-fg-muted">Header</p>
					<button
						onclick={() => copyJson('header')}
						class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg"
					>
						{#if copiedHeader}
							<Check class="h-3.5 w-3.5 text-accent" />
							Copied
						{:else}
							<Copy class="h-3.5 w-3.5" />
							Copy
						{/if}
					</button>
				</div>
				<textarea
					value={headerJson}
					readonly
					rows="8"
					spellcheck="false"
					class="mt-2 w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg focus:border-accent focus:outline-none"
				></textarea>
			</div>

			<div>
				<div class="flex items-center justify-between gap-2">
					<p class="font-mono text-xs uppercase tracking-wide text-fg-muted">Payload</p>
					<button
						onclick={() => copyJson('payload')}
						class="flex cursor-pointer items-center gap-1.5 rounded-none border border-border px-2.5 py-1.5 text-xs text-fg-muted transition hover:border-accent/50 hover:text-fg"
					>
						{#if copiedPayload}
							<Check class="h-3.5 w-3.5 text-accent" />
							Copied
						{:else}
							<Copy class="h-3.5 w-3.5" />
							Copy
						{/if}
					</button>
				</div>
				<textarea
					value={payloadJson}
					readonly
					rows="8"
					spellcheck="false"
					class="mt-2 w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg focus:border-accent focus:outline-none"
				></textarea>
			</div>
		</div>

		{#if claims.length}
			<div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
				{#each claims as claim (claim.label)}
					<div class="rounded-none border border-border bg-bg-alt p-3">
						<p class="font-mono text-xs uppercase tracking-wide text-fg-muted">{claim.label}</p>
						<p class="mt-1 text-sm text-fg">{claim.value}</p>
						{#if claim.note}
							<p class="mt-0.5 text-xs text-accent">{claim.note}</p>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		<div class="mt-6">
			<p class="font-mono text-xs uppercase tracking-wide text-fg-muted">Signature</p>
			<p class="mt-2 break-all rounded-none border border-border bg-bg-alt p-4 font-mono text-sm text-fg-muted">
				{decoded.signature}
			</p>
		</div>

		<div class="mt-6">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="jwt-key" class="font-mono text-xs uppercase tracking-wide text-fg-muted">
					Verify with {sharedSecret ? 'secret' : 'public key'}
				</label>
				<div class="flex items-center gap-3">
					{#if sharedSecret}
						<label class="flex cursor-pointer items-center gap-2 text-xs text-fg-muted hover:text-fg">
							<input type="checkbox" bind:checked={secretIsBase64} class="accent-accent" />
							Secret is Base64
						</label>
					{/if}
					<PasteButton onpaste={(text) => (key = text)} />
				</div>
			</div>
			<textarea
				id="jwt-key"
				bind:value={key}
				rows="4"
				placeholder={sharedSecret
					? 'The shared secret, or a JWK...'
					: 'A public key or certificate as PEM, a JWK, or a JWKS...'}
				spellcheck="false"
				autocomplete="off"
				class="mt-2 block w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-sm break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			></textarea>
			<div role="status">
				{#if verification}
					<p
						class={`mt-2 flex items-start gap-1.5 text-xs ${
							verification.status === 'valid'
								? 'text-green-400'
								: verification.status === 'invalid'
									? 'text-red-400'
									: 'text-yellow-500'
						}`}
					>
						{#if verification.status === 'valid'}
							<CircleCheck class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{:else if verification.status === 'invalid'}
							<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{:else}
							<TriangleAlert class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{/if}
						{verification.message}
					</p>
				{:else}
					<p class="mt-2 text-xs text-fg-muted">
						Not verified yet. Enter the key to check that the token was not changed.
					</p>
				{/if}
			</div>
		</div>
	{:else}
		<div class="flex h-full min-h-64 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted">
			Decoded header and payload will appear here.
		</div>
	{/if}
	</div>
	</div>

	<LocalOnlyNote />
</section>
