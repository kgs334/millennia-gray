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
	VOICE: a 2000s celebrity weekly (Star, Us, In Touch, J-14) turned on the reader: loud, colorful, nosy.
	IDEA: each dilemma is its own cover story in its own color; the reader judges on a heat bar from blue (let it slide) to red (throw the book).
	PICTURE: the full-screen map in candy colors; covers with slanted outlined cover lines, red callout tags and name tags.
	COLOUR and TYPE: hot pink, cyan, yellow, plus one color per scenario; Anton slanted for cover lines, Archivo Narrow for text.
	LAYOUT: color fields with white panels, labels and badges layered on top; one 8px spacing scale.
	*/
	:global(:root) {
		color-scheme: light;
		--paper: #ffd4e8;
		--paper-2: #ffe6f2;
		--card: #ffffff;
		--ink: #121212;
		--ink-soft: #4a4a4a;
		--rule: #121212;
		--night: #121212;
		--pink: #ec1c8c;
		--cyan: #00aeef;
		--yellow: #ffe100;
		--green: #2fae3b;
		--red: #e8202a;
		--blue: #1d4ed8;
		--gray: #8c8b87;
		--marker: #e8202a;
		--highlight: #ffe100;
		--halftone: #8f8e89;
		--grid: #ffb8d9;
		--focus: #00aeef;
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
		--color-bg: var(--paper);
		--color-fg: var(--ink);
	}
	:global(body) {
		margin: 0;
		background: var(--pink);
		color: var(--ink);
		font: 500 18px/1.45 var(--font-text);
		overflow-x: clip;
	}
	:global(*) {
		box-sizing: border-box;
		min-width: 0;
	}

	/* every non-map screen sits on its scenario's color, with a halftone like printed ink */
	:global(.screen) {
		min-height: 100dvh;
		background:
			radial-gradient(circle, rgb(255 255 255 / 0.16) 1.6px, transparent 2px) 0 0 / 9px 9px,
			var(--area, var(--pink));
	}
	:global(.strap) {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--s2);
		min-height: 44px;
		padding: 0 var(--gutter);
		background: var(--yellow);
		color: var(--ink);
		font: 700 0.95rem var(--font-ui);
	}
	:global(.strap .text-btn) {
		color: var(--ink);
	}
	:global(.strap b) {
		font: italic 400 1.15rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.02em;
	}
	:global(.wrap) {
		width: 100%;
		max-width: calc(var(--wrap) + 2 * var(--gutter));
		margin: 0 auto;
		padding: var(--s4) var(--gutter) var(--s5);
	}
	/* slanted cover-line type with a black outline and drop shadow */
	:global(.cover-type) {
		font-family: var(--font-head);
		font-weight: 400;
		font-style: italic;
		text-transform: uppercase;
		color: var(--yellow);
		-webkit-text-stroke: 2px var(--ink);
		paint-order: stroke fill;
		text-shadow: 4px 4px 0 var(--ink);
		letter-spacing: 0.01em;
	}
	:global(.banner) {
		display: inline-block;
		padding: 3px var(--s1) 1px;
		background: var(--ink);
		color: var(--yellow);
		font: italic 400 1rem/1.3 var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	/* red callout tag, like the labels pointing at a photo */
	:global(.callout) {
		display: inline-block;
		padding: 2px 6px 0;
		background: var(--red);
		color: #fff;
		font: 400 0.8rem/1.3 var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.03em;
		vertical-align: 0.35em;
		border: 1.5px solid var(--yellow);
	}
	/* round badge, like "Special double issue!" */
	:global(.badge) {
		display: inline-grid;
		place-items: center;
		aspect-ratio: 1;
		padding: 10px;
		border-radius: 50%;
		background: var(--cyan);
		color: #fff;
		border: 3px solid #fff;
		box-shadow: 0 0 0 2px var(--ink);
		font: italic 400 1rem/1.05 var(--font-head);
		text-transform: uppercase;
		text-align: center;
		text-shadow: 2px 2px 0 var(--ink);
	}
	/* white panel with a colored title bar */
	:global(.panel-box) {
		background: var(--card);
		border: 3px solid var(--ink);
		box-shadow: 6px 6px 0 var(--ink);
	}
	:global(.panel-title) {
		margin: 0;
		padding: var(--s1) var(--s2) 6px;
		background: var(--pink);
		color: #fff;
		font: italic 400 1.4rem/1.1 var(--font-head);
		text-transform: uppercase;
		text-shadow: 2px 2px 0 var(--ink);
		border-bottom: 3px solid var(--ink);
	}
	:global(.btn) {
		display: inline-flex;
		align-items: center;
		gap: var(--s1);
		min-height: 54px;
		padding: 3px var(--s3) 0;
		border: 3px solid var(--ink);
		background: var(--yellow);
		color: var(--ink);
		font: italic 400 1.45rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.02em;
		cursor: pointer;
		box-shadow: 5px 5px 0 var(--ink);
		transition: transform 120ms ease;
	}
	:global(.btn:hover:not(:disabled)) {
		transform: translate(-2px, -2px);
	}
	:global(.btn:disabled) {
		opacity: 0.55;
		cursor: not-allowed;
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
		background: rgb(18 18 18 / 0.6);
	}
	.panel {
		width: min(640px, 100%);
		max-height: 85dvh;
		overflow: auto;
		padding: 0 var(--s3) var(--s3);
		background: var(--card);
		border: 3px solid var(--ink);
		box-shadow: 8px 8px 0 var(--ink);
		font-size: 1rem;
	}
	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 0 calc(-1 * var(--s3)) var(--s2);
		padding: var(--s1) var(--s3);
		background: var(--cyan);
		border-bottom: 3px solid var(--ink);
	}
	.panel h2 {
		margin: 0;
		font: italic 400 1.75rem var(--font-head);
		text-transform: uppercase;
		color: #fff;
		text-shadow: 2px 2px 0 var(--ink);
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
