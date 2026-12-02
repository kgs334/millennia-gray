<script>
	// One screen at a time: map → scenario → why → data → map … until every
	// area is filled in and the map zooms out.
	import { fade } from "svelte/transition";
	import { scenarios, sources } from "$data/story.js";
	import { mapOptions, DEFAULT_MAP } from "$data/maps.js";
	import MapScreen from "$components/screens/MapScreen.svelte";
	import ScenarioScreen from "$components/screens/ScenarioScreen.svelte";
	import WhyScreen from "$components/screens/WhyScreen.svelte";
	import DataScreen from "$components/screens/DataScreen.svelte";

	let screen = $state("map"); // map | scenario | why | data
	let current = $state(0);
	let pendingChoice = $state(null);
	let answers = $state(scenarios.map(() => null));
	let fresh = $state(-1); // the area just filled, so it can ink in
	let mapId = $state(DEFAULT_MAP);
	let player = $state(null); // where the reader is standing on the map
	let showSources = $state(false);

	const total = scenarios.length;
	const scenario = $derived(scenarios[current]);
	const mapOption = $derived(mapOptions.find((m) => m.id === mapId) ?? mapOptions[0]);

	function go(next) {
		screen = next;
		window.scrollTo({ top: 0 });
	}
	function pick(i) {
		current = i;
		pendingChoice = null;
		go("scenario");
	}
	function choose(id) {
		pendingChoice = id;
		go("why");
	}
	function submitWhy({ why, flags }) {
		const optionIndex = scenario.options.findIndex((o) => o.id === pendingChoice);
		answers[current] = { choice: pendingChoice, optionIndex, why, flags };
		fresh = current;
		go("data");
	}
	function restart() {
		answers = scenarios.map(() => null);
		player = null;
		fresh = -1;
		go("map");
	}
</script>

{#key screen + current + mapId}
	<div class="screen-wrap" in:fade={{ duration: 260 }}>
		{#if screen === "map"}
			<MapScreen
				{answers}
				{fresh}
				{mapOption}
				bind:player
				onpick={pick}
				onrestart={restart}
				onsources={() => (showSources = true)}
			/>
		{:else if screen === "scenario"}
			<ScenarioScreen {scenario} index={current} {total} onchoose={choose} onback={() => go("map")} />
		{:else if screen === "why"}
			<WhyScreen
				{scenario}
				index={current}
				{total}
				choice={pendingChoice}
				onsubmit={submitWhy}
				onback={() => go("scenario")}
			/>
		{:else if screen === "data"}
			<DataScreen {scenario} index={current} {total} answer={answers[current]} onnext={() => go("map")} />
		{/if}
	</div>
{/key}

{#if showSources}
	<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="sources-title" transition:fade={{ duration: 150 }}>
		<div class="panel">
			<div class="panel-head">
				<h2 id="sources-title">Sources: the receipts</h2>
				<button class="text-btn" onclick={() => (showSources = false)}>Close</button>
			</div>
			<ol>
				{#each sources as s}
					<li><b>{s.name}</b>: {s.use}</li>
				{/each}
			</ol>
			<p class="muted">
				Method: words in your answers are matched against a keyword list based on the Moral Foundations
				Dictionary. Answers stay in your browser and aren’t saved. TK.
			</p>
		</div>
	</div>
{/if}

<svelte:window onkeydown={(e) => e.key === "Escape" && (showSources = false)} />

<style>
	/*
	VOICE: a 2000s gossip weekly turned on the reader: the court of public opinion, and you are both judge and judged.
	IDEA: the title is the palette. Red = throw the book, blue = let it slide, gray = the gray area. The map fills with your verdicts.
	PICTURE: the full-screen map; covers with a white cover line; red marker circles ("circle of shame") on the words that gave you away.
	COLOUR and TYPE: newsprint gray ground, charcoal panels, red/blue only for verdicts, yellow only as highlighter; Anton, Archivo Narrow, Permanent Marker for scribbles.
	LAYOUT: strapline + masthead, cover-story screens, "who did it worse?" split for bias; one 8px spacing scale.
	*/
	:global(:root) {
		color-scheme: light;
		/* gray is the ground: the whole site sits in the gray area */
		--paper: #d8d7d2;
		--paper-2: #c9c8c2;
		--card: #ecebe6;
		--ink: #1c1c1f;
		--ink-soft: #4d4c49;
		--rule: #1c1c1f;
		--night: #26262a;
		/* the two poles of a verdict */
		--red: #d42a2f;
		--blue: #2348c8;
		--gray: #8c8b87;
		/* marker and highlighter: the tabloid's (and the reader's) judgment */
		--marker: #e0262b;
		--highlight: #ffe14d;
		--halftone: #8f8e89;
		--grid: #c7c6c0;
		--focus: #ffe14d;
		--s1: 8px;
		--s2: 16px;
		--s3: 24px;
		--s4: 32px;
		--s5: 48px;
		--wrap: 1200px;
		--gutter: clamp(16px, 4vw, 40px);
		--font-head: "Anton", Impact, "Arial Narrow Bold", sans-serif;
		--font-ui: "Archivo Narrow", "Arial Narrow", Arial, sans-serif;
		--font-text: "Archivo Narrow", "Arial Narrow", Arial, sans-serif;
		--font-hand: "Permanent Marker", "Comic Sans MS", cursive;
		--color-bg: var(--paper);
		--color-fg: var(--ink);
	}
	:global(body) {
		margin: 0;
		background: var(--paper);
		color: var(--ink);
		font: 500 18px/1.45 var(--font-text);
		overflow-x: clip;
	}
	:global(*) {
		box-sizing: border-box;
		min-width: 0;
	}

	/* every non-map screen: strapline bar on top, content in one wrap */
	:global(.screen) {
		min-height: 100dvh;
		background:
			radial-gradient(circle, #00000014 1px, transparent 1.4px) 0 0 / 6px 6px,
			var(--paper);
	}
	:global(.strap) {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--s2);
		min-height: 44px;
		padding: 0 var(--gutter);
		background: var(--night);
		color: #fff;
		font: 700 0.95rem var(--font-ui);
	}
	:global(.strap .text-btn) {
		color: #fff;
		text-decoration-color: var(--gray);
	}
	:global(.strap b) {
		font: 400 1.05rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.02em;
		color: #fff;
	}
	/* hand-drawn marker note */
	:global(.scrawl) {
		font: 400 1.35rem/1.1 var(--font-hand);
		color: var(--marker);
	}
	/* red marker circle around a word */
	:global(.circled) {
		position: relative;
		display: inline-block;
		padding: 0 0.25em;
		white-space: nowrap;
	}
	:global(.circled::after) {
		content: "";
		position: absolute;
		inset: -0.2em -0.1em -0.15em;
		border: 2.5px solid var(--marker);
		border-radius: 50% 45% 55% 48% / 55% 50% 45% 50%;
		transform: rotate(-3deg);
		pointer-events: none;
	}
	:global(.wrap) {
		width: 100%;
		max-width: calc(var(--wrap) + 2 * var(--gutter));
		margin: 0 auto;
		padding: var(--s4) var(--gutter) var(--s5);
	}
	/* red banner tag, e.g. EXCLUSIVE */
	:global(.banner) {
		display: inline-block;
		padding: 2px var(--s1) 0;
		background: var(--night);
		color: #fff;
		font: 400 1rem/1.35 var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	:global(.btn) {
		display: inline-flex;
		align-items: center;
		gap: var(--s1);
		min-height: 52px;
		padding: 2px var(--s3) 0;
		border: 0;
		background: var(--night);
		color: #fff;
		font: 400 1.4rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.02em;
		cursor: pointer;
		box-shadow: 4px 4px 0 var(--marker);
		transition: transform 120ms ease;
	}
	:global(.btn:hover) {
		transform: translate(-2px, -2px);
	}
	:global(.text-btn) {
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink);
		font: 700 1rem var(--font-ui);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
		cursor: pointer;
	}
	:global(.btn:focus-visible),
	:global(.text-btn:focus-visible),
	:global(.choice:focus-visible),
	:global(select:focus-visible),
	:global(input:focus-visible),
	:global(textarea:focus-visible) {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}

	.overlay {
		position: fixed;
		inset: 0;
		z-index: 50;
		display: grid;
		place-items: center;
		padding: var(--s2);
		background: rgb(28 28 31 / 0.7);
	}
	.panel {
		width: min(640px, 100%);
		max-height: 85dvh;
		overflow: auto;
		padding: 0 var(--s3) var(--s3);
		background: var(--card);
		font-size: 1rem;
	}
	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 0 calc(-1 * var(--s3)) var(--s2);
		padding: var(--s1) var(--s3);
		background: var(--night);
	}
	.panel-head .text-btn {
		color: #fff;
	}
	.panel h2 {
		margin: 0;
		font: 400 1.75rem var(--font-head);
		text-transform: uppercase;
		color: #fff;
	}
	.panel ol {
		margin: 0 0 var(--s2);
		padding-left: 1.4rem;
		display: grid;
		gap: var(--s1);
	}
	.muted {
		color: var(--ink-soft);
	}
</style>
