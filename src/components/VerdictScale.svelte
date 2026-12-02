<script>
	// The project's key: blue = let it slide, gray = the gray area, red = throw the book.
	// Pass `value` (-1…1) to mark where a verdict lands; `ticks` marks several.
	import { BLUE, GRAY, RED } from "$utils/verdict.js";

	let { value = null, ticks = [], label = "You", other = null, otherLabel = "Avg. reader" } = $props();
	const pct = (v) => `${((Math.max(-1, Math.min(1, v)) + 1) / 2) * 100}%`;
</script>

<div class="vscale" role="img" aria-label="Scale from let it slide (blue) through gray to throw the book (red){value !== null ? `; ${label} at ${Math.round(value * 100)}` : ''}">
	<div class="bar" class:marked={value !== null || ticks.length} class:both={other !== null} style="background: linear-gradient(90deg, {BLUE}, {GRAY} 50%, {RED})">
		{#each ticks as t}
			<span class="tick" style:left={pct(t)}></span>
		{/each}
		{#if other !== null}
			<span class="other" style:left={pct(other)}><b>{otherLabel}</b></span>
		{/if}
		{#if value !== null}
			<span class="you" style:left={pct(value)}><b>{label}</b></span>
		{/if}
	</div>
	<div class="ends">
		<span>Let it slide</span>
		<span>Gray area</span>
		<span>Throw the book</span>
	</div>
</div>

<style>
	.vscale {
		width: 100%;
		font-family: var(--font-ui);
	}
	.bar {
		position: relative;
		height: 14px;
	}
	.bar.marked {
		margin-top: 22px;
	}
	.tick {
		position: absolute;
		top: -3px;
		bottom: -3px;
		width: 3px;
		margin-left: -1.5px;
		background: var(--ink);
	}
	.you {
		position: absolute;
		top: -6px;
		bottom: -6px;
		width: 6px;
		margin-left: -3px;
		background: var(--ink);
		outline: 2px solid var(--highlight);
	}
	.you b {
		position: absolute;
		bottom: calc(100% + 2px);
		left: 50%;
		transform: translateX(-50%);
		font: italic 400 1rem/1 var(--font-head);
		text-transform: uppercase;
		color: var(--ink);
		white-space: nowrap;
	}
	.bar.both {
		margin-bottom: 22px;
	}
	.other {
		position: absolute;
		top: -4px;
		bottom: -4px;
		width: 4px;
		margin-left: -2px;
		background: #fff;
		outline: 2px solid var(--ink);
	}
	.other b {
		position: absolute;
		top: calc(100% + 4px);
		left: 50%;
		transform: translateX(-50%);
		font: 700 0.8rem/1 var(--font-ui);
		white-space: nowrap;
	}
	.both + .ends {
		display: none;
	}
	.ends {
		display: flex;
		justify-content: space-between;
		margin-top: 6px;
		font: 700 0.8rem var(--font-ui);
		text-transform: uppercase;
		letter-spacing: 0.03em;
		color: var(--ink-soft);
	}
</style>
