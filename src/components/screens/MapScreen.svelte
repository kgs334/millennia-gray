<script>
	import GameMap from "$components/GameMap.svelte";
	import Swatch from "$components/Swatch.svelte";
	import { intro, scenarios } from "$data/story.js";
	import { foundations } from "$data/lexicon.js";
	import { mapOptions, SHOW_MAP_SWITCHER, CAMERA_ZOOM } from "$data/maps.js";

	let {
		answers,
		fresh,
		mapOption,
		mapId = $bindable(),
		player = $bindable(),
		onpick,
		onrestart,
		onsources
	} = $props();

	const idx = Object.fromEntries(scenarios.map((s, i) => [s.id, i]));
	const missing = (i) => (scenarios[i].requires ?? []).filter((id) => !answers[idx[id]]);
	const locked = $derived(scenarios.map((_, i) => !answers[i] && missing(i).length > 0));
	const lockReasons = $derived(
		scenarios.map((_, i) => {
			const m = missing(i).map((id) => scenarios[idx[id]].title);
			return m.length ? `Locked. Finish ${m.join(" and ")} first.` : "";
		})
	);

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
	const today = new Date().toLocaleDateString("en-US", {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric"
	});
</script>

<div class="front">
	<header class="head">
		<div class="ear">
			<b>{total} gray areas inside</b>
			<span>{finished ? "All five filled in" : "Explore the map to find them"}</span>
		</div>
		<h1 class="masthead">{intro.title}</h1>
		<div class="ear right">
			<b>Filled in: {done} of {total}</b>
			<span class="dots" aria-hidden="true">
				{#each scenarios as s, i}
					<span class="dot" style:background={answers[i] ? s.color : null}></span>
				{/each}
			</span>
		</div>
	</header>

	<div class="dateline">
		<span>Vol. I, No. 1</span>
		<span class="date">{today}</span>
	</div>

	<div class="page">
		<figure class="lead">
			<div class="map-box">
				<GameMap
					svgString={mapOption.svg}
					{answers}
					{fresh}
					{locked}
					{lockReasons}
					colors={scenarios.map((s) => s.color)}
					labels={scenarios.map((s) => s.title)}
					reveal={finished}
					zoom={CAMERA_ZOOM}
					bind:player
					onopen={onpick}
				/>
			</div>
			<figcaption>
				{#if finished}
					{intro.finished}
				{:else}
					<b>How to play:</b> move with the arrow keys (or W A S D), or click or tap where you want to go.
					Stand in an open gray area and press Enter to open it. Dark, dashed areas are locked until you
					finish the ones before them.
				{/if}
			</figcaption>
		</figure>

		<aside class="side">
			<h2>{finished ? "Your edition" : "In this edition"}</h2>
			<p class="edition">{intro.edition}</p>
			<ol class="index">
				{#each scenarios as s, i}
					{@const a = answers[i]}
					<li>
						{#if a}
							<Swatch color={s.color} k={a.optionIndex} />
							<span class="entry">
								<b>{s.title}</b>
								<span class="sub">You said: {s.options[a.optionIndex].label}</span>
							</span>
						{:else if locked[i]}
							<span class="num locked" aria-hidden="true">
								<svg viewBox="0 0 16 18" width="14" height="16"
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
								<b class="dim">{s.title}</b>
								<span class="sub">{lockReasons[i]}</span>
							</span>
						{:else}
							<span class="num">{i + 1}</span>
							<button class="entry open" onclick={() => onpick(i)} disabled={finished}>
								<b>{s.title}</b>
								<span class="sub">Open now · {s.eraLabel}</span>
							</button>
						{/if}
					</li>
				{/each}
			</ol>

			{#if finished}
				<div class="legend">
					<p class="leg-title">How to read the map</p>
					<p>Each area has its own ink. The texture shows which answer you picked:</p>
					<ul>
						{#each ["1st answer", "2nd", "3rd", "4th"] as l, k}
							<li><Swatch color="var(--ink)" {k} /> {l}</li>
						{/each}
					</ul>
				</div>
				{#if tally.length}
					<p class="tally">Your reasons leaned most on <b>{tally.join(", ")}</b>.</p>
				{/if}
				<button class="btn" onclick={onrestart}>Start over</button>
			{/if}
			<button class="text-btn sources" onclick={onsources}>Sources and method</button>
		</aside>
	</div>

	{#if SHOW_MAP_SWITCHER}
		<div class="draft">
			<label>
				<span>Draft only: map idea</span>
				<select bind:value={mapId} onchange={() => (player = null)}>
					{#each mapOptions as m}<option value={m.id}>{m.label}</option>{/each}
				</select>
			</label>
			<p>{mapOption.idea}</p>
		</div>
	{/if}
</div>

<style>
	.front {
		max-width: 1240px;
		margin: 0 auto;
		padding: clamp(0.75rem, 2.5vw, 1.75rem) max(4vw, 16px) 3rem;
	}
	.head {
		display: grid;
		grid-template-columns: minmax(0, 10rem) minmax(0, 1fr) minmax(0, 10rem);
		align-items: center;
		gap: 1rem;
		font-family: var(--font-ui);
		font-size: 0.875rem;
	}
	.ear {
		display: grid;
		gap: 2px;
		padding: 6px 10px;
		border: 1.5px solid var(--ink);
		max-width: 15rem;
	}
	.ear.right {
		text-align: right;
		justify-items: end;
	}
	.dots {
		display: flex;
		gap: 4px;
	}
	.dot {
		width: 12px;
		height: 12px;
		border: 1.5px solid var(--ink);
		border-radius: 50%;
		background: transparent;
	}
	.masthead {
		margin: 0.25rem 0 0;
		font: 400 clamp(2.2rem, 4.6vw, 3.6rem) / 1 var(--font-masthead);
		text-align: center;
		text-wrap: balance;
		letter-spacing: -0.01em;
	}
	.dateline {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		flex-wrap: wrap;
		margin-top: 0.75rem;
		padding: 5px 2px;
		border-top: 4px double var(--rule);
		border-bottom: 1px solid var(--rule);
		font: 700 0.875rem var(--font-ui);
	}
	.page {
		display: grid;
		grid-template-columns: minmax(0, 2.6fr) minmax(0, 1fr);
		gap: 0;
		margin-top: 1rem;
	}
	.lead {
		margin: 0;
		padding-right: clamp(1rem, 2.5vw, 2rem);
		border-right: 1px solid var(--rule);
	}
	.map-box {
		height: calc(100dvh - 13rem);
		min-height: 360px;
		max-height: 760px;
	}
	figcaption {
		margin-top: 0.75rem;
		padding-top: 0.5rem;
		border-top: 1px solid var(--rule);
		font: italic 1.05rem/1.4 var(--font-text);
	}
	.side {
		padding-left: clamp(1rem, 2.5vw, 2rem);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}
	.side h2 {
		margin: 0;
		font: 900 1.6rem/1.1 var(--font-head);
	}
	.edition {
		margin: 0;
		font-style: italic;
		color: var(--ink-soft);
	}
	.index {
		list-style: none;
		margin: 0;
		padding: 0;
		width: 100%;
		border-top: 3px solid var(--rule);
	}
	.index li {
		display: grid;
		grid-template-columns: 2.25rem minmax(0, 1fr);
		gap: 0.6rem;
		align-items: center;
		padding: 0.55rem 0;
		border-bottom: 1px solid var(--rule);
	}
	.num {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		font: 900 1.25rem var(--font-head);
		border: 1.5px solid var(--ink);
		border-radius: 50%;
	}
	.num.locked {
		border-style: dashed;
		color: var(--ink-soft);
	}
	.dim {
		color: var(--ink-soft);
	}
	.entry {
		display: grid;
		gap: 1px;
		text-align: left;
		font: 1rem/1.25 var(--font-text);
		color: var(--ink);
	}
	.entry b {
		font: 700 1.1rem/1.2 var(--font-head);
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
	}
	.sub {
		font: 0.875rem var(--font-ui);
		color: var(--ink-soft);
	}
	.legend {
		width: 100%;
		padding: 0.6rem 0.75rem;
		border: 1.5px solid var(--ink);
		font-size: 0.9375rem;
	}
	.legend p {
		margin: 0 0 0.4rem;
	}
	.leg-title {
		font: 700 1rem var(--font-ui);
	}
	.legend ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.35rem;
		font-family: var(--font-ui);
	}
	.legend li {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
	.tally {
		margin: 0;
	}
	.sources {
		margin-top: auto;
	}
	.draft {
		margin-top: 2rem;
		padding: 0.75rem 1rem;
		border: 2px dashed var(--halftone);
		font-family: var(--font-ui);
		font-size: 0.9375rem;
	}
	.draft label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		font-weight: 700;
	}
	.draft select {
		min-height: 44px;
		padding: 0 0.75rem;
		border: 1.5px solid var(--ink);
		border-radius: 0;
		background: var(--paper);
		color: var(--ink);
		font: 16px var(--font-ui);
		appearance: auto;
		-webkit-appearance: auto;
	}
	.draft p {
		margin: 0.5rem 0 0;
		color: var(--ink-soft);
	}
	@media (max-width: 820px) {
		.page {
			grid-template-columns: minmax(0, 1fr);
		}
		.lead {
			padding-right: 0;
			border-right: 0;
		}
		.side {
			padding-left: 0;
			padding-top: 1rem;
		}
		.map-box {
			height: auto;
			min-height: 0;
			aspect-ratio: 4 / 5;
			max-height: 70dvh;
		}
		.head {
			grid-template-columns: 1fr 1fr;
		}
		.masthead {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.ear span:not(.dots) {
			display: none;
		}
	}
</style>
