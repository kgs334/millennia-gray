<script>
	// Each scenario is "clipped" from a different era of media. The markup is
	// shared; the look comes from the era-* classes below. Set `era` in story.js.
	import Placeholder from "$components/Placeholder.svelte";

	let { scenario, index, total, onchoose, onback } = $props();
	const era = $derived(scenario.era ?? "newspaper");
</script>

<div class="screen era-{era}">
	<nav class="bar">
		<button class="text-btn" onclick={onback}>← Back to the front page</button>
		<span class="kicker">Gray area {index + 1} of {total}</span>
	</nav>

	<article class="piece">
		<header class="piece-head">
			{#if era === "forum"}
				<span class="crumbs">Message Boards › Family &amp; Relationships › Am I wrong?</span>
			{/if}
			<span class="era-tag">{scenario.eraLabel}</span>
			<h2>{scenario.title}</h2>
			{#if era === "forum"}
				<span class="byline">Posted by <u>throwaway_83</u> · 11:42 PM</span>
			{:else if era === "feed"}
				<span class="byline"><span class="avatar"></span><b>Celeb Watch</b> @celebwatch · 2h</span>
			{:else if era === "magazine"}
				<span class="byline">A letter to our advice column</span>
			{:else if era === "tvguide"}
				<span class="byline">8:00 PM · Drama · 60 min</span>
			{:else}
				<span class="byline">Special to the Gazette</span>
			{/if}
		</header>

		<div class="piece-body">
			<div class="art">
				<Placeholder
					label="Scenario illustration"
					note="Set illustration in story.js"
					src={scenario.illustration}
					alt={scenario.title}
				/>
			</div>
			<div class="copy">
				<p class="prompt">{scenario.prompt}</p>
				<p class="ask">
					{#if era === "forum"}Cast your verdict:{:else if era === "feed"}Poll:{:else if era === "magazine"}What do you think, reader?{:else if era === "tvguide"}Viewers’ choice:{:else}Readers’ poll:{/if}
				</p>
				<div class="choices">
					{#each scenario.options as opt}
						<button class="choice" onclick={() => onchoose(opt.id)}>
							<span class="box" aria-hidden="true"></span>
							<span class="label">{opt.label}</span>
						</button>
					{/each}
				</div>
			</div>
		</div>
	</article>
</div>

<style>
	.piece {
		width: 100%;
		max-width: 1080px;
		margin: 0 auto;
	}
	.piece-head {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.35rem;
		margin-bottom: 1.25rem;
	}
	h2 {
		margin: 0;
		text-wrap: balance;
	}
	.byline,
	.crumbs {
		font-size: 0.875rem;
	}
	.piece-body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(1.25rem, 3.5vw, 3rem);
		align-items: start;
	}
	.art {
		aspect-ratio: 4 / 3;
	}
	.prompt {
		margin: 0 0 1.25rem;
		font-size: clamp(1.15rem, 2vw, 1.35rem);
		line-height: 1.5;
	}
	.ask {
		margin: 0 0 0.6rem;
		font-weight: 700;
	}
	.choices {
		display: grid;
		gap: 0.6rem;
	}
	.choice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		min-height: 54px;
		padding: 0.6rem 1rem;
		text-align: left;
		cursor: pointer;
		font-size: 1.05rem;
		transition:
			transform 120ms ease,
			box-shadow 120ms ease,
			background 120ms ease;
	}
	.box {
		flex: none;
		width: 18px;
		height: 18px;
	}

	/* ── 1938 newspaper ─────────────────────────────── */
	.era-newspaper .piece {
		padding: clamp(1rem, 3vw, 2rem);
		border-top: 6px double var(--ink);
		border-bottom: 2px solid var(--ink);
	}
	.era-newspaper .era-tag {
		font: 700 0.875rem var(--font-ui);
		color: var(--red);
	}
	.era-newspaper h2 {
		font: 900 clamp(2.6rem, 6vw, 4.5rem) / 0.98 var(--font-head);
		text-transform: uppercase;
	}
	.era-newspaper .byline {
		font: italic 1rem var(--font-text);
	}
	.era-newspaper .art :global(.ph) {
		border-radius: 0;
		border: 1.5px solid var(--ink);
		background: radial-gradient(circle, #0000001f 1.2px, transparent 1.6px) 0 0 / 7px 7px, var(--paper);
	}
	.era-newspaper .prompt {
		font-family: var(--font-text);
	}
	.era-newspaper .prompt::first-letter {
		float: left;
		font: 900 3.6em/0.8 var(--font-head);
		padding: 0.08em 0.08em 0 0;
	}
	.era-newspaper .ask {
		font: 700 1rem var(--font-ui);
		border-top: 1px solid var(--ink);
		padding-top: 0.5rem;
	}
	.era-newspaper .choice {
		border: 2px dashed var(--ink);
		background: var(--paper);
		color: var(--ink);
		font-family: var(--font-text);
		border-radius: 0;
	}
	.era-newspaper .box {
		border: 2px solid var(--ink);
	}
	.era-newspaper .choice:hover {
		background: var(--ink);
		color: var(--paper);
	}
	.era-newspaper .choice:hover .box {
		border-color: var(--paper);
	}

	/* ── 1974 TV listings ───────────────────────────── */
	.era-tvguide {
		background: #f3e2bd;
		--tv-brown: #4a2c17;
		--tv-orange: #d9581d;
		--tv-mustard: #e0a526;
	}
	.era-tvguide .bar {
		border-color: var(--tv-brown);
	}
	.era-tvguide .piece {
		padding: clamp(1rem, 3vw, 2rem);
		background: #fbf0d6;
		border: 4px solid var(--tv-brown);
		border-radius: 28px;
		box-shadow: 10px 10px 0 var(--tv-orange);
		color: var(--tv-brown);
	}
	.era-tvguide .era-tag {
		padding: 3px 14px;
		border-radius: 99px;
		background: var(--tv-brown);
		color: #fbf0d6;
		font: 700 0.875rem var(--font-ui);
	}
	.era-tvguide h2 {
		font: 400 clamp(2.6rem, 6vw, 4.25rem) / 1 "Shrikhand", var(--font-head);
		color: var(--tv-orange);
		text-shadow: 3px 3px 0 var(--tv-mustard);
	}
	.era-tvguide .byline {
		font: 700 1rem var(--font-ui);
	}
	.era-tvguide .art :global(.ph) {
		border-radius: 40px / 32px;
		border: 4px solid var(--tv-brown);
		background: #e9d3a4;
	}
	.era-tvguide .prompt {
		font-family: var(--font-ui);
		font-size: 1.2rem;
	}
	.era-tvguide .ask {
		font: 400 1.25rem "Shrikhand", var(--font-head);
		color: var(--tv-orange);
	}
	.era-tvguide .choice {
		border: 0;
		border-radius: 99px;
		background: var(--tv-brown);
		color: #fbf0d6;
		font: 700 1.1rem var(--font-ui);
	}
	.era-tvguide .box {
		border-radius: 50%;
		background: var(--tv-mustard);
	}
	.era-tvguide .choice:hover {
		background: var(--tv-orange);
		transform: translateX(6px);
	}

	/* ── 2003 message board ─────────────────────────── */
	.era-forum {
		background: #dfe5ec;
		font-family: Verdana, Tahoma, Geneva, sans-serif;
	}
	.era-forum .bar,
	.era-forum .kicker,
	.era-forum .text-btn {
		font-family: Verdana, Tahoma, sans-serif;
		color: #1a3d7c;
		border-color: #9fb0c8;
	}
	.era-forum .piece {
		background: #fff;
		border: 1px solid #7f93b2;
	}
	.era-forum .piece-head {
		margin: 0;
		padding: 0.6rem 0.9rem;
		gap: 0.2rem;
		background: linear-gradient(#5a7fc0, #2c4f8f);
		color: #fff;
	}
	.era-forum .crumbs {
		font-size: 0.8125rem;
		color: #dfe8ff;
	}
	.era-forum .era-tag {
		order: 3;
		font-size: 0.8125rem;
		color: #ffe9a6;
	}
	.era-forum h2 {
		font: 700 1.4rem/1.25 Verdana, Tahoma, sans-serif;
	}
	.era-forum .byline {
		font-size: 0.8125rem;
		color: #dfe8ff;
	}
	.era-forum .piece-body {
		padding: 1rem 0.9rem 1.25rem;
		background: #f5f7fa;
	}
	.era-forum .art :global(.ph) {
		border-radius: 0;
		border: 1px solid #7f93b2;
		background: #fff;
	}
	.era-forum .prompt {
		font: 15px/1.6 Verdana, Tahoma, sans-serif;
	}
	.era-forum .ask {
		font-size: 0.875rem;
	}
	.era-forum .choice {
		border: 2px outset #d8d8d8;
		border-radius: 0;
		background: linear-gradient(#ffffff, #dcdcdc);
		color: #000;
		font: 14px Verdana, Tahoma, sans-serif;
		min-height: 44px;
	}
	.era-forum .box {
		border: 1px solid #555;
		background: #fff;
		width: 14px;
		height: 14px;
	}
	.era-forum .choice:hover {
		border-style: inset;
		background: linear-gradient(#dcdcdc, #ffffff);
	}

	/* ── 1957 home magazine ─────────────────────────── */
	.era-magazine {
		background: #f6d7cf;
		--mag-teal: #1f7f79;
		--mag-red: #c23b3b;
	}
	.era-magazine .bar {
		border-color: var(--mag-teal);
	}
	.era-magazine .piece {
		position: relative;
		padding: clamp(1.25rem, 3vw, 2.25rem);
		background: #fff6ee;
		border: 3px solid var(--mag-teal);
		outline: 1px solid var(--mag-teal);
		outline-offset: -10px;
	}
	.era-magazine .era-tag {
		position: absolute;
		top: -22px;
		right: 18px;
		display: grid;
		place-items: center;
		width: 104px;
		height: 104px;
		padding: 12px;
		background: var(--mag-red);
		color: #fff6ee;
		font: 700 0.8125rem/1.15 var(--font-ui);
		text-align: center;
		clip-path: polygon(50% 0, 61% 14%, 79% 8%, 80% 26%, 98% 32%, 88% 48%, 100% 63%, 82% 70%, 82% 89%, 63% 84%, 50% 100%, 37% 84%, 18% 89%, 18% 70%, 0 63%, 12% 48%, 2% 32%, 20% 26%, 21% 8%, 39% 14%);
		transform: rotate(8deg);
	}
	.era-magazine h2 {
		font: 400 clamp(3rem, 7vw, 5rem) / 1 "Yellowtail", cursive;
		color: var(--mag-teal);
		padding-right: 100px;
	}
	.era-magazine .byline {
		font: italic 1rem var(--font-head);
	}
	.era-magazine .art :global(.ph) {
		border-radius: 50% 50% 46% 46% / 40% 40% 50% 50%;
		border: 3px solid var(--mag-teal);
		background: radial-gradient(circle, #1f7f7922 1.5px, transparent 2px) 0 0 / 8px 8px, #fff6ee;
	}
	.era-magazine .prompt {
		font: 1.25rem/1.55 var(--font-head);
	}
	.era-magazine .ask {
		font: italic 700 1.1rem var(--font-head);
		color: var(--mag-red);
	}
	.era-magazine .choice {
		border: 2px solid var(--mag-teal);
		border-radius: 12px;
		background: #fff;
		color: var(--mag-teal);
		font: 700 1.1rem var(--font-head);
	}
	.era-magazine .box {
		border-radius: 50%;
		border: 2px solid var(--mag-red);
	}
	.era-magazine .choice:hover {
		background: var(--mag-teal);
		color: #fff6ee;
	}

	/* ── 2016 social feed ───────────────────────────── */
	.era-feed {
		background: #e6ecf0;
		font-family: -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
	}
	.era-feed .bar {
		border-color: #ccd6dd;
	}
	.era-feed .piece {
		max-width: 760px;
		background: #fff;
		border: 1px solid #ccd6dd;
		border-radius: 16px;
		overflow: hidden;
	}
	.era-feed .piece-head {
		padding: 1rem 1.25rem 0;
		margin-bottom: 0.75rem;
	}
	.era-feed .era-tag {
		order: 3;
		padding: 2px 8px;
		background: #e0245e;
		color: #fff;
		font: 400 0.95rem "Anton", Impact, sans-serif;
	}
	.era-feed .byline {
		order: -1;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: #657786;
		font-size: 0.9375rem;
	}
	.era-feed .byline b {
		color: #14171a;
	}
	.avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: #aab8c2;
	}
	.era-feed h2 {
		font: 400 clamp(2.2rem, 5.5vw, 3.4rem) / 1 "Anton", Impact, sans-serif;
		text-transform: uppercase;
		color: #14171a;
	}
	.era-feed .piece-body {
		grid-template-columns: minmax(0, 1fr);
		padding: 0 1.25rem 1.25rem;
	}
	.era-feed .art {
		aspect-ratio: 2 / 1;
	}
	.era-feed .art :global(.ph) {
		border-radius: 14px;
		border: 1px solid #ccd6dd;
		background: #f5f8fa;
	}
	.era-feed .prompt {
		font: 1.2rem/1.45 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
		color: #14171a;
	}
	.era-feed .ask {
		color: #657786;
		font-size: 0.9375rem;
	}
	.era-feed .choice {
		border: 2px solid #1da1f2;
		border-radius: 99px;
		background: #fff;
		color: #1da1f2;
		font: 700 1.05rem -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
	}
	.era-feed .box {
		display: none;
	}
	.era-feed .choice:hover {
		background: #e8f5fd;
	}

	@media (max-width: 760px) {
		.piece-body {
			grid-template-columns: minmax(0, 1fr);
		}
		.era-magazine .era-tag {
			width: 84px;
			height: 84px;
			font-size: 0.75rem;
			top: -14px;
			right: 8px;
		}
		.era-magazine h2 {
			padding-right: 76px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.choice {
			transition: none;
		}
		.choice:hover {
			transform: none !important;
		}
	}
</style>
