<script>
	// The home screen: the game map fills the window under a magazine-style
	// header (strapline + masthead). The story list and results float on top.
	import { onMount } from "svelte";
	import { fly } from "svelte/transition";
	import GameMap from "$components/GameMap.svelte";
	import Swatch from "$components/Swatch.svelte";
	import { intro, scenarios, COLOR_BY } from "$data/story.js";
	import { leanColor, leanLabel, overall } from "$utils/verdict.js";
	import VerdictScale from "$components/VerdictScale.svelte";
	import { foundations } from "$data/lexicon.js";
	import { CAMERA_ZOOM } from "$data/maps.js";

	let { answers, fresh, mapOption, player = $bindable(), onpick, onrestart, onsources } = $props();

	const idx = Object.fromEntries(scenarios.map((s, i) => [s.id, i]));
	const missing = (i) => (scenarios[i].requires ?? []).filter((id) => !answers[idx[id]]);
	const locked = $derived(scenarios.map((_, i) => !answers[i] && missing(i).length > 0));
	const lockReasons = $derived(
		scenarios.map((_, i) => {
			const m = missing(i).map((id) => scenarios[idx[id]].title);
			return m.length ? `Finish ${m.join(" and ")} first.` : "";
		})
	);

	// the color each area shows: your verdict on the blue–gray–red scale (or the area's own color)
	const colors = $derived(
		scenarios.map((s, i) => {
			const a = answers[i];
			if (COLOR_BY === "verdict") return a ? leanColor(s.options[a.optionIndex].lean) : "var(--gray)";
			return s.color;
		})
	);
	const record = $derived(overall(answers, scenarios));
	const done = $derived(answers.filter(Boolean).length);
	const total = scenarios.length;
	const finished = $derived(done === total);
	const tally = $derived.by(() => {
		const counts = {};
		for (const a of answers) for (const f of a?.flags ?? []) counts[f.key] = (counts[f.key] ?? 0) + f.words.length;
		return Object.entries(counts)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 3)
			.map(([key]) => foundations[key].label);
	});
	const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

	// Header height, and the space overlays take at the zoom-out, so the picture is framed around them
	const narrow = typeof window !== "undefined" && window.innerWidth < 760;
	const vh = typeof window !== "undefined" ? window.innerHeight : 800;
	const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
	const TOP = narrow ? 88 : 104;
	const insets = narrow
		? { top: TOP, right: 0, bottom: Math.round(vh * 0.44), left: 0 }
		: { top: TOP, right: Math.min(400, vw * 0.34) + 32, bottom: 0, left: 0 };

	let showIndex = $state(false);
	let showResults = $state(false);
	onMount(() => {
		if (!finished) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const t = setTimeout(() => (showResults = true), reduce ? 0 : 4000);
		return () => clearTimeout(t);
	});
</script>

<div class="mapscreen" style:--top="{TOP}px">
	<div class="map-layer">
		<GameMap
			svgString={mapOption.svg}
			{answers}
			{fresh}
			{locked}
			{lockReasons}
			{colors}
			labels={scenarios.map((s) => s.title)}
			reveal={finished}
			zoom={CAMERA_ZOOM}
			{insets}
			hudTop={TOP + 16}
			bind:player
			onopen={onpick}
		/>
	</div>

	<header class="top">
		<div class="strapline">
			<span class="plus"
				><b>Plus!</b> Who gets judged harsher? · TV’s baddest antiheroes · The wedding war</span
			>
			<span class="issue">{today} · Issue No. 1</span>
			<span class="tip">{finished ? "All five exposed!" : "Tap where to go, then tap Open"}</span>
		</div>
		<div class="mast">
			<h1 class="logo">
				<span class="l-red">Red,</span>
				<span class="l-blue">Blue</span>
				<span class="l-gray">&amp; <span class="mill">Millennia&nbsp;</span>Gray</span>
			</h1>
			<div class="tools">
				<span class="progress" aria-label="{done} of {total} filled in">
					<span class="squares" aria-hidden="true">
						{#each scenarios as s, i}
							<span class="sq" style:background={answers[i] ? colors[i] : null}></span>
						{/each}
					</span>
					<span><b>{done}</b> of {total} exposed</span>
				</span>
				{#if !finished}
					<button class="tab" aria-expanded={showIndex} onclick={() => (showIndex = !showIndex)}>
						{showIndex ? "Close" : "Inside"}
					</button>
				{/if}
				<button class="tab ghost" onclick={onsources}>Sources</button>
			</div>
		</div>
	</header>

	{#if !finished && COLOR_BY === "verdict"}
		<div class="scale-key">
			<VerdictScale />
		</div>
	{/if}

	{#if !finished}
		<div class="howto">
			<span class="banner">How to play</span>
			<p class="long">
				Move with <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> or click where to go. Press <kbd>Enter</kbd> on a gray
				area to open it. Locked areas open in order.
			</p>
			<p class="short">Tap where to go, then tap Open.</p>
		</div>
	{/if}

	{#if showIndex && !finished}
		<aside class="drawer" transition:fly={{ x: 40, duration: 200 }} aria-label="Stories in this issue">
			<h2 class="drawer-head">Inside this issue</h2>
			<div class="drawer-body">
				<p class="dek">{intro.edition}</p>
				{@render storyList()}
			</div>
		</aside>
	{/if}

	{#if finished && showResults}
		<aside class="drawer" transition:fly={{ y: 40, duration: 300 }} aria-label="Your results">
			<h2 class="drawer-head">Your record</h2>
			<div class="drawer-body">
				<p class="overall">
					<span class="ov-label">Overall, you’re</span>
					<span class="ov-name" style:color={record.color}>{record.name}</span>
					<span class="ov-sub">{leanLabel(record.avg)}</span>
				</p>
				<VerdictScale value={record.avg} />
				<p class="dek">{intro.finished}</p>
				{@render storyList()}
				{#if tally.length}
					<p class="tally">Your reasons leaned most on <mark>{tally.join(", ")}</mark>.</p>
				{/if}
				<button class="btn" onclick={onrestart}>Start over</button>
			</div>
		</aside>
	{/if}
</div>

{#snippet storyList()}
	<ol class="index">
		{#each scenarios as s, i}
			{@const a = answers[i]}
			<li class:locked={locked[i]}>
				{#if a}
					<Swatch color={colors[i]} size={finished ? 24 : 32} />
					<span class="entry">
						<b>{s.title}</b>
						<span class="sub">You said: {s.options[a.optionIndex].label}</span>
					</span>
				{:else if locked[i]}
					<span class="num" aria-hidden="true">
						<svg viewBox="0 0 16 18" width="16" height="18"
							><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2" /><rect
								x="1.5"
								y="8"
								width="13"
								height="9"
								rx="1.5"
								fill="currentColor"
							/></svg
						>
					</span>
					<span class="entry">
						<b>{s.title}</b>
						<span class="sub">Locked. {lockReasons[i]}</span>
					</span>
				{:else}
					<span class="num open-num">{i + 1}</span>
					<button class="entry open" onclick={() => onpick(i)}>
						<span class="kick">Open now</span>
						<b>{s.title}</b>
					</button>
				{/if}
			</li>
		{/each}
	</ol>
{/snippet}

<style>
	.mapscreen {
		position: relative;
		width: 100%;
		height: 100dvh;
		overflow: hidden;
	}
	.map-layer {
		position: absolute;
		inset: 0;
	}

	/* ── header: strapline + masthead ─────────────────── */
	.top {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: var(--top);
		display: grid;
		grid-template-rows: 32px minmax(0, 1fr);
		background: var(--pink);
		color: #fff;
		border-bottom: 3px solid var(--ink);
		z-index: 5;
	}
	.strapline {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--s2);
		padding: 0 var(--gutter);
		background: var(--yellow);
		color: var(--ink);
		border-bottom: 3px solid var(--ink);
		font: 700 0.875rem var(--font-ui);
		white-space: nowrap;
		overflow: hidden;
	}
	.strapline b {
		display: inline-block;
		padding: 1px 6px 0;
		background: var(--red);
		color: #fff;
		font: 400 1rem var(--font-head);
		text-transform: uppercase;
		margin-right: 4px;
	}
	.plus {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.mast {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s2);
		padding: 0 var(--gutter);
	}
	.logo {
		display: flex;
		align-items: stretch;
		margin: 0;
		font: 400 2.3rem/1 var(--font-head);
		text-transform: uppercase;
		white-space: nowrap;
	}
	.logo {
		font-style: italic;
		filter: drop-shadow(3px 3px 0 var(--ink));
	}
	.logo > span {
		padding: 6px 10px 2px;
		color: #fff;
		border: 3px solid #fff;
		margin-left: -3px;
		text-shadow: 2px 2px 0 rgb(0 0 0 / 0.35);
	}
	.l-red {
		background: var(--red);
	}
	.l-blue {
		background: var(--blue);
	}
	.l-gray {
		background: var(--gray);
	}
	.tools {
		display: flex;
		align-items: center;
		gap: var(--s1);
	}
	.progress {
		display: flex;
		align-items: center;
		gap: var(--s1);
		margin-right: var(--s1);
		font: 700 1rem var(--font-ui);
		white-space: nowrap;
	}
	.progress b {
		font: 400 1.4rem var(--font-head);
		color: var(--yellow);
		-webkit-text-stroke: 1.5px var(--ink);
		paint-order: stroke fill;
	}
	.squares {
		display: flex;
		gap: 3px;
	}
	.sq {
		width: 14px;
		height: 14px;
		border: 2px solid #fff;
		background: transparent;
	}
	.tab {
		min-height: 44px;
		padding: 2px var(--s2) 0;
		border: 3px solid var(--ink);
		background: var(--yellow);
		color: var(--ink);
		font: italic 400 1.15rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.03em;
		cursor: pointer;
	}
	.tab[aria-expanded="true"] {
		background: #fff;
	}
	.tab.ghost {
		background: #fff;
		color: var(--ink);
	}
	.tab:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 2px;
	}

	/* the blue–gray–red key in the corner of the map */
	.scale-key {
		position: absolute;
		right: var(--gutter);
		bottom: var(--s2);
		z-index: 4;
		width: 300px;
		padding: 10px 12px 8px;
		background: var(--card);
		box-shadow: 4px 4px 0 rgb(0 0 0 / 0.2);
		pointer-events: none;
	}

	/* how to play box */
	.howto {
		position: absolute;
		left: var(--gutter);
		top: calc(var(--top) + var(--s2));
		z-index: 4;
		width: min(320px, calc(100% - 2 * var(--gutter)));
		background: var(--card);
		border: 3px solid var(--ink);
		box-shadow: 5px 5px 0 var(--ink);
		pointer-events: none;
	}
	.howto .banner {
		display: block;
		background: var(--cyan);
		text-shadow: 2px 2px 0 var(--ink);
		border-bottom: 3px solid var(--ink);
	}
	.howto p {
		margin: 0;
		padding: var(--s1) var(--s2) var(--s2);
		font: 700 0.95rem/1.5 var(--font-ui);
	}
	.short,
	.tip {
		display: none;
	}
	kbd {
		display: inline-block;
		min-width: 1.5em;
		margin: 0 1px;
		padding: 0 4px;
		background: var(--night);
		color: #fff;
		font: 700 0.8rem/1.4 var(--font-ui);
		text-align: center;
	}

	/* ── side panel (inside list / results) ───────────── */
	.drawer {
		position: absolute;
		top: calc(var(--top) + var(--s2));
		right: var(--gutter);
		z-index: 6;
		width: min(400px, 34vw);
		max-height: calc(100dvh - var(--top) - 2 * var(--s2));
		display: flex;
		flex-direction: column;
		background: var(--card);
		border: 3px solid var(--ink);
		box-shadow: 8px 8px 0 var(--ink);
	}
	.drawer-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s1);
		margin: 0;
		padding: var(--s1) var(--s2) 6px;
		background: var(--cyan);
		color: #fff;
		border-bottom: 3px solid var(--ink);
		text-shadow: 2px 2px 0 var(--ink);
		font: italic 400 1.75rem/1.1 var(--font-head);
		text-transform: uppercase;
	}
	.drawer-head .banner {
		font-size: 0.95rem;
	}
	.drawer-body {
		overflow: auto;
		padding: var(--s2);
	}
	.dek {
		margin: 0 0 var(--s2);
		font: italic 700 1rem/1.4 var(--font-ui);
	}
	.index {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 3px solid var(--ink);
	}
	.index li {
		display: grid;
		grid-template-columns: 40px minmax(0, 1fr);
		gap: var(--s2);
		align-items: center;
		padding: 10px 0;
		border-bottom: 1px solid #c9c9c9;
	}
	.num {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		background: var(--paper-2);
		color: var(--ink-soft);
		font: 400 1.5rem var(--font-head);
	}
	.open-num {
		background: var(--pink);
		color: #fff;
	}
	.entry {
		display: grid;
		gap: 2px;
		text-align: left;
		font: 500 0.95rem/1.3 var(--font-ui);
		color: var(--ink);
	}
	.entry b {
		font: 400 1.3rem/1.1 var(--font-head);
		text-transform: uppercase;
	}
	li.locked .entry b {
		color: var(--ink-soft);
	}
	.kick {
		font: 700 0.8rem var(--font-ui);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--ink-soft);
	}
	.open {
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.open:hover b {
		text-decoration: underline;
		text-decoration-color: var(--marker);
		text-decoration-thickness: 3px;
	}
	.sub {
		color: var(--ink-soft);
	}
	.overall {
		display: grid;
		margin: 0 0 var(--s1);
	}
	.ov-label {
		font: 700 0.95rem var(--font-ui);
		color: var(--ink-soft);
	}
	.ov-name {
		font: italic 400 2.2rem/1 var(--font-head);
		text-transform: uppercase;
		-webkit-text-stroke: 1.5px var(--ink);
		paint-order: stroke fill;
	}
	.ov-sub {
		justify-self: start;
		margin-top: 4px;
		padding: 2px 6px 0;
		background: var(--red);
		color: #fff;
		font: italic 400 1rem/1.3 var(--font-head);
		text-transform: uppercase;
	}
	.overall + :global(.vscale) {
		margin-bottom: var(--s2);
	}
	.drawer:has(.overall) .dek {
		margin-bottom: var(--s1);
		font-size: 0.9rem;
	}
	.drawer:has(.overall) .tally {
		margin: 12px 0;
	}
	.drawer:has(.overall) .index li {
		grid-template-columns: 24px minmax(0, 1fr);
		gap: 12px;
		padding: 6px 0;
	}
	.drawer:has(.overall) .entry b {
		font-size: 1.1rem;
	}
	.tally {
		margin: var(--s2) 0;
		font-weight: 700;
	}
	.tally mark {
		background: var(--highlight);
		color: inherit;
		padding: 0 4px;
	}

	@media (max-width: 900px) {
		.plus {
			display: none;
		}
		.strapline {
			justify-content: flex-end;
		}
		.progress > span:last-child {
			display: none;
		}
	}
	@media (max-width: 760px) {
		.top {
			grid-template-rows: 28px minmax(0, 1fr);
		}
		.logo {
			font-size: 1.3rem;
		}
		.logo > span {
			padding: 5px 6px 1px;
		}
		.mill,
		.progress {
			display: none;
		}
		.squares {
			display: none;
		}
		.issue {
			display: none;
		}
		.tip {
			display: inline;
		}
		.strapline {
			justify-content: center;
		}
		.tab {
			white-space: nowrap;
		}
		.l2 {
			display: none;
		}
		.progress {
			margin-right: 0;
		}
		.tab {
			padding: 2px 12px 0;
			font-size: 1rem;
		}
		.scale-key {
			display: none;
		}
		.howto {
			display: none;
		}
		.drawer {
			left: var(--gutter);
			right: var(--gutter);
			width: auto;
		}
		.drawer:has(.overall) {
			top: auto;
			bottom: var(--s2);
			max-height: 42dvh;
		}
	}
	@media (pointer: coarse) {
		.howto .long {
			display: none;
		}
		.howto .short {
			display: block;
		}
		.tip {
			display: inline;
		}
		.issue,
		.plus {
			display: none;
		}
		.strapline {
			justify-content: center;
		}
	}
</style>
