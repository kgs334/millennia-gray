<script>
	// "The data desk": a newspaper inside page connecting the reader's answer
	// and keywords to the data, with dropdowns/sliders for bias variables.
	import Chart from "$components/Chart.svelte";
	import Swatch from "$components/Swatch.svelte";
	import { getChartData } from "$data/chartData.js";

	let { scenario, index, total, answer, onnext } = $props();

	let values = $state(
		Object.fromEntries(scenario.controls.map((c) => [c.id, c.type === "range" ? c.value : c.options[0]]))
	);

	const chosen = $derived(scenario.options[answer.optionIndex]);

	function highlight(text) {
		const colorOf = new Map(answer.flags.flatMap((f) => f.words.map((w) => [w, f.color])));
		return text
			.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
			.replace(/[A-Za-z']+/g, (w) =>
				colorOf.has(w.toLowerCase()) ? `<mark style="--c:${colorOf.get(w.toLowerCase())}">${w}</mark>` : w
			);
	}
</script>

<div class="screen" style="--area:{scenario.color}">
	<nav class="bar">
		<span class="kicker">The Data Desk · Gray area {index + 1} of {total}</span>
		<span class="kicker">{scenario.title}</span>
	</nav>

	<article class="desk">
		<h2>{scenario.question}</h2>

		<div class="cols">
			<section>
				<h3>Your verdict</h3>
				<p class="verdict">
					<Swatch color={scenario.color} k={answer.optionIndex} size={26} />
					<b>{chosen.label}</b>
				</p>
				<p>{chosen.blurb}</p>
			</section>
			<section>
				<h3>Your reasons</h3>
				{#if answer.why.trim()}
					<blockquote>“{@html highlight(answer.why)}”</blockquote>
				{/if}
				{#if answer.flags.length}
					<ul class="flags">
						{#each answer.flags as f}
							<li style="--c:{f.color}">
								<b>{f.label}.</b> {f.blurb} Placeholder: how people who lean on {f.label.toLowerCase()}
								answered this in the data. TK.
							</li>
						{/each}
					</ul>
				{:else}
					<p class="muted">
						{answer.why.trim() ? "No keywords matched yet." : "You skipped the letter."} Placeholder: general note
						on how values shape answers to this dilemma. TK.
					</p>
				{/if}
			</section>
		</div>

		<section class="controls" aria-label="Change the variables">
			<h3>What if one thing changed?</h3>
			<p class="c-dek">Change who is involved and watch the numbers move.</p>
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
		</section>

		<div class="charts" class:single={scenario.charts.length === 1}>
			{#each scenario.charts as chart (chart.id)}
				<Chart {chart} color={scenario.color} data={getChartData(chart, scenario.controls, values)} />
			{/each}
		</div>
		<p class="note">All numbers on this page are placeholder data.</p>

		<div class="next-row">
			<button class="btn" onclick={onnext}>Back to the front page →</button>
		</div>
	</article>
</div>

<style>
	.desk {
		width: 100%;
		max-width: 1080px;
		margin: 0 auto;
	}
	h2 {
		margin: 0 0 1.25rem;
		padding-bottom: 0.75rem;
		border-bottom: 4px double var(--rule);
		font: 900 clamp(1.9rem, 4.4vw, 3.1rem) / 1.05 var(--font-head);
		text-wrap: balance;
	}
	h3 {
		margin: 0 0 0.5rem;
		font: 700 1.05rem var(--font-ui);
		color: var(--area);
		filter: brightness(0.8);
	}
	.cols {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin-bottom: 1.5rem;
	}
	.cols section {
		padding: 0 clamp(1rem, 2.5vw, 1.75rem);
	}
	.cols section:first-child {
		padding-left: 0;
		border-right: 1px solid var(--rule);
	}
	.cols section:last-child {
		padding-right: 0;
	}
	.cols p {
		margin: 0 0 0.75rem;
	}
	.verdict {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font: 700 1.35rem/1.2 var(--font-head);
	}
	blockquote {
		margin: 0 0 0.75rem;
		font: italic 1.2rem/1.5 var(--font-head);
	}
	blockquote :global(mark) {
		background: color-mix(in srgb, var(--c) 25%, transparent);
		color: inherit;
		border-bottom: 2px solid var(--c);
		padding: 0 2px;
	}
	.flags {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.5rem;
		font-size: 0.975rem;
	}
	.flags li {
		padding-left: 0.7rem;
		border-left: 4px solid var(--c);
	}
	.muted {
		color: var(--ink-soft);
	}
	.controls {
		padding: 1rem 1.25rem 1.1rem;
		margin-bottom: 1.25rem;
		border: 2px solid var(--ink);
		border-top: 10px solid var(--area);
		background: var(--paper-2);
	}
	.controls h3 {
		color: var(--ink);
		filter: none;
		font: 900 1.35rem var(--font-head);
		margin: 0;
	}
	.c-dek {
		margin: 0.1rem 0 0.9rem;
		font-style: italic;
		color: var(--ink-soft);
	}
	.control-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 1rem 1.5rem;
	}
	.control {
		display: grid;
		gap: 0.35rem;
		font: 0.95rem var(--font-ui);
	}
	.c-label {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
	}
	select {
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
	input[type="range"] {
		width: 100%;
		min-height: 44px;
		accent-color: var(--ink);
		appearance: auto;
		-webkit-appearance: auto;
		background: transparent;
	}
	.charts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
	}
	.charts.single {
		grid-template-columns: minmax(0, 1fr);
	}
	.note {
		margin: 0.75rem 0 0;
		font: italic 0.875rem var(--font-text);
		color: var(--ink-soft);
	}
	.next-row {
		display: flex;
		justify-content: flex-end;
		margin-top: 1.5rem;
	}
	@media (max-width: 760px) {
		.cols,
		.charts {
			grid-template-columns: minmax(0, 1fr);
		}
		.cols section,
		.cols section:first-child {
			padding: 0 0 1rem;
			border-right: 0;
		}
		.cols section:first-child {
			border-bottom: 1px solid var(--rule);
			margin-bottom: 1rem;
		}
	}
</style>
