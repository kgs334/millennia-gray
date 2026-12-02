<script>
	// "The verdict is in": where the reader's answer lands on the blue–red scale,
	// the words that gave them away (tagged), a "who gets judged harder?"
	// split for the bias variable, and the charts.
	import Chart from "$components/Chart.svelte";
	import VerdictScale from "$components/VerdictScale.svelte";
	import { getChartData } from "$data/chartData.js";
	import { leanColor, leanLabel } from "$utils/verdict.js";

	let { scenario, index, total, answer, onnext } = $props();

	let values = $state(
		Object.fromEntries(scenario.controls.map((c) => [c.id, c.type === "range" ? c.value : c.options[0]]))
	);

	const chosen = $derived(scenario.options[answer.optionIndex]);
	const lean = $derived(chosen.lean ?? 0);
	const tagOf = $derived(new Map(answer.flags.flatMap((f) => f.words.map((w) => [w, f.label.split(" /")[0]]))));
	const pieces = $derived(answer.why.split(/([A-Za-z']+)/));

	// PLACEHOLDER: where the average reader landed (replace with real data)
	const crowd = $derived(
		(getChartData({ id: scenario.id + "-crowd", type: "bars", categories: ["x"] })[0].value - 50) / 50
	);

	// "Who gets judged harder?": the first dropdown's options side by side
	const split = $derived(scenario.controls.find((c) => c.type === "select"));
	const splitData = $derived(
		split
			? getChartData({ id: scenario.id + "-split", type: "bars", categories: split.options.slice(0, 3) })
			: []
	);
	const splitMax = $derived(Math.max(...splitData.map((d) => d.value), 1));
</script>

<div class="screen" style="--area:{scenario.color}">
	<div class="strap">
		<b>The verdict is in!</b>
		<span>Story {index + 1} of {total} · {scenario.title}</span>
	</div>

	<div class="wrap">
		<header class="head">
			<span class="banner">The big question</span>
			<h2>{scenario.question}</h2>
		</header>

		<div class="cols">
			<section class="panel-box">
				<h3 class="panel-title">Your verdict</h3>
				<div class="card-body">
					<p class="verdict" style:--lean={leanColor(lean)}>
						<span class="chip">{chosen.label}</span>
						<span class="callout">{leanLabel(lean)}</span>
					</p>
					<VerdictScale value={lean} other={crowd} otherLabel="Avg. reader (placeholder)" />
					<p>{chosen.blurb}</p>
				</div>
			</section>

			<section class="panel-box">
				<h3 class="panel-title cyan">What gave you away</h3>
				<div class="card-body">
					{#if answer.why.trim()}
						<blockquote>
							“{#each pieces as p}{#if tagOf.has(p.toLowerCase())}<mark>{p}</mark><span class="callout"
										>{tagOf.get(p.toLowerCase())}</span
									>{:else}{p}{/if}{/each}”
						</blockquote>
					{/if}
					{#if answer.flags.length}
						<ul class="flags">
							{#each answer.flags as f}
								<li>
									<b>{f.label}.</b> {f.blurb} Placeholder: how people who lean on {f.label.toLowerCase()} answered
									this in the data. TK.
								</li>
							{/each}
						</ul>
					{:else}
						<p class="muted">
							{answer.why.trim() ? "Nothing got tagged this time." : "No comment."} Placeholder: general note on how
							values shape answers to this dilemma. TK.
						</p>
					{/if}
				</div>
			</section>
		</div>

		{#if split}
			<section class="panel-box versus">
				<h3 class="panel-title red">Who gets judged harder?</h3>
				<div class="card-body">
					<p class="v-dek">Same story, different person. Share who said it was wrong:</p>
					<div class="v-grid" style:--n={splitData.length}>
						{#each splitData as d, i}
							<div class="v-col">
								{#if i > 0}<span class="vs" aria-hidden="true">vs.</span>{/if}
								<span class="v-who">{d.label}</span>
								<span class="v-num">{d.value}%</span>
								<span class="v-bar"><span style:width="{(d.value / splitMax) * 100}%"></span></span>
								{#if d.value === splitMax}<span class="callout v-note">Judged harder!</span>{/if}
							</div>
						{/each}
					</div>
					<p class="muted small">Placeholder numbers.</p>
				</div>
			</section>
		{/if}

		<section class="panel-box whatif" aria-label="Change the variables">
			<h3 class="panel-title green">What if…?</h3>
			<div class="card-body">
				<p class="v-dek">Change who’s involved and watch the numbers move.</p>
				<div class="control-row">
					{#each scenario.controls as c (c.id)}
						<label class="control">
							<span class="c-label">
								{c.label}
								{#if c.type === "range"}<b>{c.format ? c.format(values[c.id]) : values[c.id]}</b>{/if}
							</span>
							{#if c.type === "select"}
								<select bind:value={values[c.id]}>
									{#each c.options as o}<option value={o}>{o}</option>{/each}
								</select>
							{:else}
								<input type="range" min={c.min} max={c.max} step={c.step} bind:value={values[c.id]} />
							{/if}
						</label>
					{/each}
				</div>
			</div>
		</section>

		<div class="charts" class:single={scenario.charts.length === 1}>
			{#each scenario.charts as chart (chart.id)}
				<Chart {chart} color={scenario.color} data={getChartData(chart, scenario.controls, values)} />
			{/each}
		</div>

		<div class="foot">
			<p class="note">All numbers on this page are placeholder data.</p>
			<button class="btn" onclick={onnext}>Back to the map →</button>
		</div>
	</div>
</div>

<style>
	.head {
		margin-bottom: var(--s4);
	}
	h2 {
		margin: var(--s1) 0 0;
		color: #fff;
		font: italic 400 clamp(2.2rem, 5vw, 3.75rem) / 1 var(--font-head);
		text-transform: uppercase;
		text-wrap: balance;
		-webkit-text-stroke: 2px var(--ink);
		paint-order: stroke fill;
		text-shadow: 4px 4px 0 var(--ink);
	}
	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--s4);
		align-items: start;
		margin-bottom: var(--s4);
	}
	.panel-title.cyan {
		background: var(--cyan);
	}
	.panel-title.red {
		background: var(--red);
	}
	.panel-title.green {
		background: var(--green);
	}
	.card-body {
		padding: var(--s2);
	}
	.card-body > :last-child {
		margin-bottom: 0;
	}
	.card-body p {
		margin: 0 0 var(--s2);
	}
	.card-body p.verdict {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s1) var(--s2);
		margin-bottom: var(--s3);
	}
	.chip {
		padding: 5px 10px 1px;
		background: var(--lean);
		border: 3px solid var(--ink);
		color: #fff;
		font: italic 400 1.6rem/1.2 var(--font-head);
		text-transform: uppercase;
		text-shadow: 2px 2px 0 var(--ink);
	}
	.verdict :global(.callout) {
		vertical-align: middle;
		font-size: 1rem;
	}
	.card-body :global(.vscale) {
		margin-bottom: var(--s3);
	}
	blockquote {
		margin: 0 0 var(--s2);
		font: italic 700 1.25rem/2 var(--font-ui);
	}
	blockquote mark {
		background: var(--yellow);
		color: inherit;
		padding: 0 3px;
	}
	blockquote :global(.callout) {
		margin: 0 4px 0 2px;
		font-style: normal;
	}
	.flags {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--s1);
	}
	.flags li {
		position: relative;
		padding-left: 22px;
	}
	.flags li::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0.4em;
		width: 12px;
		height: 12px;
		background: var(--red);
	}
	.muted {
		color: var(--ink-soft);
	}
	.small {
		font-size: 0.9rem;
	}
	.versus,
	.whatif {
		margin-bottom: var(--s4);
	}
	.v-dek {
		font-weight: 700;
	}
	.v-grid {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		gap: var(--s4);
		margin-bottom: var(--s2);
	}
	.v-col {
		position: relative;
		display: grid;
		gap: 6px;
		align-content: start;
		justify-items: start;
		padding: var(--s2);
		background: var(--paper-2);
		border: 2px solid var(--ink);
	}
	.vs {
		position: absolute;
		left: calc(-1 * var(--s4) / 2);
		top: 50%;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--yellow);
		border: 2px solid var(--ink);
		font: italic 400 1rem var(--font-head);
		text-transform: uppercase;
		z-index: 1;
	}
	.v-who {
		padding: 2px 8px 0;
		background: var(--ink);
		color: #fff;
		font: 400 1.15rem/1.3 var(--font-head);
		text-transform: uppercase;
	}
	.v-num {
		font: italic 400 3.2rem/1 var(--font-head);
		color: var(--area);
		-webkit-text-stroke: 2px var(--ink);
		paint-order: stroke fill;
	}
	.v-bar {
		width: 100%;
		height: 12px;
		background: #fff;
		border: 2px solid var(--ink);
	}
	.v-bar span {
		display: block;
		height: 100%;
		background: var(--red);
		transition: width 450ms ease;
	}
	.v-note {
		font-size: 0.95rem;
	}
	.control-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: var(--s2) var(--s3);
	}
	.control {
		display: grid;
		gap: 6px;
		font: 700 1rem var(--font-ui);
	}
	.c-label {
		display: flex;
		justify-content: space-between;
		gap: var(--s1);
	}
	.c-label b {
		color: var(--pink);
	}
	select {
		min-height: 44px;
		padding: 0 12px;
		border: 2px solid var(--ink);
		border-radius: 0;
		background: #fff;
		color: var(--ink);
		font: 700 16px var(--font-ui);
		appearance: auto;
		-webkit-appearance: auto;
	}
	input[type="range"] {
		width: 100%;
		min-height: 44px;
		accent-color: var(--pink);
		appearance: auto;
		-webkit-appearance: auto;
		background: transparent;
	}
	.charts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--s4);
	}
	.charts.single {
		grid-template-columns: minmax(0, 1fr);
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--s2);
		margin-top: var(--s4);
	}
	.note {
		margin: 0;
		padding: 4px 10px 2px;
		background: #fff;
		border: 2px solid var(--ink);
		font-weight: 700;
	}
	@media (max-width: 820px) {
		.cols,
		.charts {
			grid-template-columns: minmax(0, 1fr);
		}
		.v-grid {
			gap: var(--s3);
		}
		.v-num {
			font-size: 2.4rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.v-bar span {
			transition: none;
		}
	}
</style>
