<script>
	// Pick an answer by sliding along the heat bar, from blue (let it slide)
	// through gray to red (throw the book). Each answer sits at its `lean`.
	// Drag or tap the bar, use the arrow keys on the handle, or click an answer.
	import { BLUE, GRAY, RED, leanColor } from "$utils/verdict.js";

	let { options = [], value = $bindable(null) } = $props();

	const LETTERS = ["A", "B", "C", "D"];
	const sorted = $derived([...options].sort((a, b) => (a.lean ?? 0) - (b.lean ?? 0)));
	const selected = $derived(options.find((o) => o.id === value) ?? null);

	let track;
	let dragging = $state(false);
	let dragPos = $state(0); // -1…1 while dragging
	const pos = $derived(dragging ? dragPos : (selected?.lean ?? 0));
	const pct = (v) => ((Math.max(-1, Math.min(1, v)) + 1) / 2) * 100;
	const letterOf = (o) => LETTERS[options.indexOf(o)];

	function nearest(v) {
		let best = options[0];
		for (const o of options) if (Math.abs((o.lean ?? 0) - v) < Math.abs((best.lean ?? 0) - v)) best = o;
		return best;
	}
	function leanAt(clientX) {
		const r = track.getBoundingClientRect();
		return ((clientX - r.left) / r.width) * 2 - 1;
	}
	function down(e) {
		dragging = true;
		track.setPointerCapture?.(e.pointerId);
		move(e);
	}
	function move(e) {
		if (!dragging) return;
		dragPos = Math.max(-1, Math.min(1, leanAt(e.clientX)));
		value = nearest(dragPos).id;
	}
	function up() {
		dragging = false;
	}
	function key(e) {
		const i = selected ? sorted.indexOf(selected) : -1;
		let next = null;
		if (e.key === "ArrowRight" || e.key === "ArrowUp") next = sorted[Math.min(sorted.length - 1, i + 1)];
		if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = sorted[Math.max(0, i < 0 ? 0 : i - 1)];
		if (e.key === "Home") next = sorted[0];
		if (e.key === "End") next = sorted[sorted.length - 1];
		if (next) {
			e.preventDefault();
			value = next.id;
		}
	}
</script>

<div class="slider">
	<div class="readout" style:--c={selected ? leanColor(selected.lean ?? 0) : "var(--gray)"}>
		{#if selected}
			<span class="letter">{letterOf(selected)}</span>
			<span class="pick">{selected.label}</span>
		{:else}
			<span class="pick hint">Slide to judge</span>
		{/if}
	</div>

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="track"
		bind:this={track}
		style="background: linear-gradient(90deg, {BLUE}, {GRAY} 50%, {RED})"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
	>
		{#each options as o}
			<span class="stop" style:left="{pct(o.lean ?? 0)}%" class:on={o === selected}>{letterOf(o)}</span>
		{/each}
		<span
			class="thumb"
			class:dragging
			style:left="{pct(pos)}%"
			role="slider"
			tabindex="0"
			aria-label="Your verdict"
			aria-valuemin="-1"
			aria-valuemax="1"
			aria-valuenow={selected?.lean ?? 0}
			aria-valuetext={selected?.label ?? "No answer yet"}
			onkeydown={key}
		></span>
	</div>
	<div class="ends">
		<span>Let it slide</span>
		<span>Gray area</span>
		<span>Throw the book</span>
	</div>

	<ul class="answers">
		{#each options as o}
			<li>
				<button
					class="choice"
					class:on={o === selected}
					style:--c={leanColor(o.lean ?? 0)}
					onclick={() => (value = o.id)}
					aria-pressed={o === selected}
				>
					<span class="letter">{letterOf(o)}</span>
					<span>{o.label}</span>
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.slider {
		display: grid;
		gap: var(--s2);
	}
	.readout {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		padding: 6px 12px;
		background: var(--c);
		border: 3px solid var(--ink);
		color: #fff;
		transition: background 200ms ease;
	}
	.readout .letter {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding-top: 3px;
		border-radius: 50%;
		background: #fff;
		color: var(--ink);
		font: 400 1.3rem var(--font-head);
	}
	.pick {
		font: italic 400 1.6rem/1.1 var(--font-head);
		text-transform: uppercase;
		text-shadow: 2px 2px 0 var(--ink);
	}
	.track {
		position: relative;
		height: 30px;
		margin: 28px 22px 0;
		border: 3px solid var(--ink);
		touch-action: none;
		cursor: pointer;
	}
	.stop {
		position: absolute;
		bottom: calc(100% + 6px);
		transform: translateX(-50%);
		font: 400 1rem/1 var(--font-head);
		color: var(--ink);
	}
	.stop::after {
		content: "";
		position: absolute;
		left: 50%;
		top: calc(100% + 3px);
		width: 3px;
		height: 36px;
		margin-left: -1.5px;
		background: rgb(255 255 255 / 0.8);
	}
	.stop.on {
		color: var(--red);
	}
	.thumb {
		position: absolute;
		top: 50%;
		width: 44px;
		height: 44px;
		margin: -22px 0 0 -22px;
		border-radius: 50%;
		background: var(--yellow);
		border: 3px solid var(--ink);
		box-shadow: 3px 3px 0 var(--ink);
		transition: left 180ms cubic-bezier(0.3, 1.3, 0.5, 1);
		cursor: grab;
	}
	.thumb.dragging {
		transition: none;
		cursor: grabbing;
	}
	.thumb:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}
	.ends {
		display: flex;
		justify-content: space-between;
		margin-top: -4px;
		font: 700 0.85rem var(--font-ui);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.answers {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 6px;
	}
	.choice {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 48px;
		padding: 4px 12px 4px 4px;
		border: 2px solid var(--ink);
		border-radius: 0;
		background: #fff;
		color: var(--ink);
		font: 700 1.05rem/1.2 var(--font-ui);
		text-align: left;
		cursor: pointer;
	}
	.choice .letter {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding-top: 2px;
		background: var(--c);
		color: #fff;
		font: 400 1.2rem var(--font-head);
	}
	.choice.on {
		background: var(--yellow);
		box-shadow: 3px 3px 0 var(--ink);
	}
	@media (prefers-reduced-motion: reduce) {
		.thumb,
		.readout {
			transition: none;
		}
	}
</style>
