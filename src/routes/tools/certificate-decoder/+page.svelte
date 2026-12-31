<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';

	const title = 'Certificate Decoder - Tools - irufano';
	const description = 'Read the validity, domains, issuer, and fingerprints of an X.509 certificate.';

	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Wand2 from '@lucide/svelte/icons/wand-2';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import Info from '@lucide/svelte/icons/info';
	import ToolButton from '#lib/components/ToolButton.svelte';
	import PasteButton from '#lib/components/PasteButton.svelte';
	import LocalOnlyNote from '#lib/components/LocalOnlyNote.svelte';
	import {
		CERTIFICATE_EXAMPLE,
		certificateDecoderState as tool
	} from '#lib/state/certificate-decoder.svelte.ts';
	import { bytesToHex } from '#lib/utils/bytes.ts';
	import { readCertificates, toPem, type Certificate } from '#lib/utils/certificate.ts';
	import { formatInZone, formatRelative } from '#lib/utils/date.ts';

	const labelClass = 'font-mono text-xs tracking-wide text-fg-muted uppercase';

	let fileInput: HTMLInputElement;

	const result = $derived(tool.input.trim() ? readCertificates(tool.input) : null);

	function validity({ notBefore, notAfter }: Certificate) {
		const now = Date.now();
		if (now < notBefore) return { ok: false, text: `Valid ${formatRelative(notBefore, now)}` };
		if (now > notAfter) return { ok: false, text: `Expired ${formatRelative(notAfter, now)}` };
		return { ok: true, text: `Expires ${formatRelative(notAfter, now)}` };
	}

	function details(certificate: Certificate) {
		return [
			{ label: 'Issuer', value: certificate.issuer },
			{ label: 'Valid from', value: formatInZone(certificate.notBefore) },
			{ label: 'Valid until', value: formatInZone(certificate.notAfter) },
			{ label: 'Names', value: certificate.alternativeNames.join('\n') },
			{ label: 'Public key', value: certificate.publicKey },
			{ label: 'Signature', value: certificate.signature },
			{ label: 'Key usage', value: certificate.keyUsage.join(', ') },
			{ label: 'Extended usage', value: certificate.extendedKeyUsage.join(', ') },
			{ label: 'Serial', value: certificate.serial }
		].filter((detail) => detail.value);
	}

	async function fingerprint(algorithm: string, { der }: Certificate): Promise<string> {
		const digest = await crypto.subtle.digest(algorithm, der);
		return bytesToHex(new Uint8Array(digest), ':').toUpperCase();
	}

	async function openFile(event: Event & { currentTarget: HTMLInputElement }) {
		const field = event.currentTarget;
		const file = field.files?.[0];
		if (!file) return;
		const bytes = new Uint8Array(await file.arrayBuffer());
		// A binary certificate starts with a DER sequence whose length takes several bytes.
		const isDer = bytes[0] === 0x30 && bytes[1] >= 0x80;
		tool.input = isDer ? toPem('CERTIFICATE', bytes) : new TextDecoder().decode(bytes);
		field.value = '';
	}
</script>

<Seo {title} {description} path="/tools/certificate-decoder" />

{#snippet row(label: string, value: string)}
	<div class="grid grid-cols-1 gap-x-3 px-4 py-2 sm:grid-cols-[8rem_1fr]">
		<dt class="font-mono text-xs leading-5 text-fg-muted">{label}</dt>
		<dd class="min-w-0 font-mono text-sm wrap-anywhere whitespace-pre-line text-fg">{value}</dd>
	</div>
{/snippet}

<section class="flex min-h-full w-full flex-col px-4 py-10 sm:px-6">
	<h1 class="sr-only">Certificate Decoder</h1>

	<div class="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2">
		<!-- Input -->
		<div class="grid min-w-0 grid-cols-1 grid-rows-[auto_1fr_auto]">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<label for="certificate-input" class={labelClass}>Certificate (PEM)</label>
				<div class="flex flex-wrap items-center gap-1">
					<ToolButton onclick={() => (tool.input = CERTIFICATE_EXAMPLE)}>
						<Wand2 class="h-3.5 w-3.5" />
						Example
					</ToolButton>
					<ToolButton onclick={() => fileInput.click()}>
						<FolderOpen class="h-3.5 w-3.5" />
						Open file
					</ToolButton>
					<PasteButton onpaste={(text) => (tool.input = text)} />
					<ToolButton onclick={() => (tool.input = '')} disabled={!tool.input}>
						<Trash2 class="h-3.5 w-3.5" />
						Clear
					</ToolButton>
				</div>
			</div>
			<input
				type="file"
				accept=".pem,.crt,.cer,.der"
				bind:this={fileInput}
				onchange={openFile}
				aria-label="Certificate file"
				class="hidden"
			/>
			<textarea
				id="certificate-input"
				bind:value={tool.input}
				placeholder="-----BEGIN CERTIFICATE-----"
				spellcheck="false"
				class="mt-2 min-h-64 w-full resize-y rounded-none border border-border bg-bg-alt p-4 font-mono text-xs leading-5 break-all text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
			></textarea>
			<div role="status">
				{#if result?.ok === false}
					<p class="mt-2 flex items-start gap-1.5 text-xs text-red-400">
						<CircleX class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						{result.error}
					</p>
				{:else if result?.ok && result.ignored.length}
					<p class="mt-2 flex items-start gap-1.5 text-xs text-fg-muted">
						<Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
						Skipped, not a certificate: {result.ignored.join(', ').toLowerCase()}.
					</p>
				{/if}
			</div>
		</div>

		<!-- Result -->
		<div class="min-w-0 space-y-6">
			{#if result?.ok}
				{#each result.certificates as certificate, i (i)}
					{const status = $derived(validity(certificate))}
					<article class="border border-border bg-bg-alt">
						<header class="border-b border-border px-4 py-3">
							<div class="flex flex-wrap items-center gap-2 font-mono text-xs">
								{#if result.certificates.length > 1}
									<span class="text-fg-muted">{i + 1} of {result.certificates.length}</span>
								{/if}
								<span
									class={`border px-1.5 py-0.5 ${
										status.ok
											? 'border-green-400/50 text-green-400'
											: 'border-red-400/50 text-red-400'
									}`}
								>
									{status.text}
								</span>
								{#if certificate.isCa}
									<span class="border border-border px-1.5 py-0.5 text-fg-muted">CA</span>
								{/if}
								{#if certificate.selfIssued}
									<span class="border border-border px-1.5 py-0.5 text-fg-muted">Self-issued</span>
								{/if}
							</div>
							<h2 class="mt-2 font-mono text-sm font-bold wrap-anywhere text-fg">
								{certificate.subject || certificate.alternativeNames[0] || 'No subject'}
							</h2>
						</header>
						<dl class="divide-y divide-border">
							{#each details(certificate) as detail (detail.label)}
								{@render row(detail.label, detail.value)}
							{/each}
							{#await fingerprint('SHA-256', certificate) then value}
								{@render row('SHA-256', value)}
							{/await}
							{#await fingerprint('SHA-1', certificate) then value}
								{@render row('SHA-1', value)}
							{/await}
						</dl>
					</article>
				{/each}
				<p class="text-xs text-fg-muted">
					Shows what the certificate says. The signature and the chain of trust are not checked.
				</p>
			{:else}
				<div
					class="flex h-full min-h-64 items-center justify-center border border-dashed border-border p-4 text-center text-sm text-fg-muted"
				>
					Certificate details will appear here.
				</div>
			{/if}
		</div>
	</div>

	<LocalOnlyNote />
</section>
