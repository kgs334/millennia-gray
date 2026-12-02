<script>
	// Dashed box that stands in for an illustration until you add one.
	let { label = "Illustration placeholder", note = "", src = null, alt = "" } = $props();
</script>

{#if src}
	<img class="art" {src} {alt} />
{:else}
	<div class="ph" role="img" aria-label={label}>
		<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
			<line x1="0" y1="0" x2="100" y2="60" />
			<line x1="100" y1="0" x2="0" y2="60" />
		</svg>
		<span class="label">{label}</span>
		{#if note}<span class="note">{note}</span>{/if}
	</div>
{/if}

<style>
	.art {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.ph {
		position: relative;
		display: grid;
		place-content: center;
		gap: 0.25rem;
		width: 100%;
		height: 100%;
		min-height: 180px;
		border: 2px dashed var(--halftone);
		border-radius: 0;
		background: var(--paper-2);
		text-align: center;
		font-family: var(--font-ui);
		overflow: hidden;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	line {
		stroke: var(--halftone);
		stroke-width: 0.3;
	}
	.label,
	.note {
		position: relative;
		padding: 0 1rem;
		background: var(--paper-2);
	}
	.label {
		font: 400 1.2rem var(--font-head);
		text-transform: uppercase;
	}
	.note {
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}
</style>
