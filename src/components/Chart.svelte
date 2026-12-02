<script>
	// Simple newspaper-style bar and line charts. `data` is [{ label, value }].
	// Swap for LayerCake or your own D3 chart once the real data is in.
	import { scaleLinear, line, curveMonotoneX } from "d3";

	let { chart, data = [], color = "var(--ink)" } = $props();

	const max = $derived(
		chart.unit === "%" || chart.unit === "/100" ? 100 : Math.max(1, ...data.map((d) => d.value)) * 1.1
	);

	let w = $state(500);
	const h = 220;
	const m = { t: 18, r: 18, b: 28, l: 34 };
	const x = $derived(scaleLinear().domain([0, Math.max(1, data.length - 1)]).range([m.l, w - m.r]));
	const y = $derived(scaleLinear().domain([0, max]).range([h - m.b, m.t]));
	const path = $derived(
		line()
			.x((_, i) => x(i))
			.y((d) => y(d.value))
			.curve(curveMonotoneX)(data)
	);
	const fmt = (v) => `${v}${chart.unit === "%" ? "%" : ""}`;
</script>

<figure class="chart" style="--c:{color}">
	<figcaption>
		<strong>{chart.title}</strong>
		{#if chart.reacts}<span class="live">Moves with the controls</span>{/if}
	</figcaption>

	{#if chart.type === "line"}
		<div class="plot" bind:clientWidth={w}>
			<svg width={w} height={h} role="img" aria-label={chart.title}>
				{#each y.ticks(4) as t}
					<line class="grid" x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} />
					<text class="tick" x={m.l - 6} y={y(t)} dy="0.32em" text-anchor="end">{t}</text>
				{/each}
				<path d={path} class="ln" />
				{#each data as d, i}
					<circle cx={x(i)} cy={y(d.value)} r="4" class="pt" />
					{#if w > 420 || i % 2 === 0}
						<text class="tick" x={x(i)} y={h - 8} text-anchor="middle">{d.label}</text>
					{/if}
				{/each}
			</svg>
		</div>
	{:else}
		<ul class="bars">
			{#each data as d (d.label)}
				<li>
					<span class="lab">{d.label}</span>
					<span class="track"><span class="fill" style:width="{(d.value / max) * 100}%"></span></span>
					<span class="val">{fmt(d.value)}</span>
				</li>
			{/each}
		</ul>
	{/if}
	<p class="src">Source: {chart.source}</p>
</figure>

<style>
	.chart {
		margin: 0;
		padding-top: 0.6rem;
		border-top: 3px solid var(--ink);
		font-family: var(--font-ui);
	}
	figcaption {
		display: grid;
		gap: 0.1rem;
		margin-bottom: 0.9rem;
		line-height: 1.25;
	}
	figcaption strong {
		font: 700 1.15rem/1.2 var(--font-head);
	}
	.live {
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}
	.bars {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.45rem;
	}
	.bars li {
		display: grid;
		grid-template-columns: minmax(5.5em, 8.5em) minmax(0, 1fr) 3.2em;
		gap: 0.6rem;
		align-items: center;
		font-size: 0.9375rem;
	}
	.lab {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.track {
		height: 18px;
		background: radial-gradient(circle, #0000002a 1px, transparent 1.4px) 0 0 / 5px 5px;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--c);
		transition: width 450ms cubic-bezier(0.3, 0.7, 0.4, 1);
	}
	.val {
		text-align: right;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.plot svg {
		display: block;
	}
	.grid {
		stroke: var(--halftone);
		stroke-dasharray: 2 3;
	}
	.tick {
		font: 12px var(--font-ui);
		fill: var(--ink-soft);
	}
	.ln {
		fill: none;
		stroke: var(--c);
		stroke-width: 3;
	}
	.pt {
		fill: var(--paper);
		stroke: var(--c);
		stroke-width: 2.5;
	}
	.src {
		margin: 0.6rem 0 0;
		font: italic 0.8125rem var(--font-text);
		color: var(--ink-soft);
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
	}
</style>
