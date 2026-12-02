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
		{#if chart.reacts}<span class="live">Live: moves with “What if…?”</span>{/if}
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
		padding: 0 var(--s2) var(--s2);
		background: var(--card);
		border: 3px solid var(--ink);
		box-shadow: 6px 6px 0 var(--ink);
		font-family: var(--font-ui);
	}
	figcaption {
		display: grid;
		gap: 6px;
		margin: 0 calc(-1 * var(--s2)) var(--s2);
		padding: var(--s1) var(--s2) 10px;
		background: var(--pink);
		border-bottom: 3px solid var(--ink);
		color: #fff;
		line-height: 1.1;
	}
	figcaption strong {
		font: italic 400 1.35rem/1.1 var(--font-head);
		text-transform: uppercase;
		text-shadow: 2px 2px 0 var(--ink);
	}
	.live {
		justify-self: start;
		padding: 3px 6px 1px;
		background: var(--yellow);
		color: var(--ink);
		font: 400 0.85rem var(--font-head);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.bars {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: var(--s1);
	}
	.bars li {
		display: grid;
		grid-template-columns: minmax(5.5em, 8.5em) minmax(0, 1fr) 3.4em;
		gap: 12px;
		align-items: center;
		font-weight: 700;
		font-size: 0.95rem;
	}
	.lab {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.track {
		height: 22px;
		background: var(--paper-2);
		border: 2px solid var(--ink);
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--c);
		transition: width 450ms cubic-bezier(0.3, 1.4, 0.5, 1);
	}
	.val {
		text-align: right;
		font: 400 1.2rem var(--font-head);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.plot svg {
		display: block;
	}
	.grid {
		stroke: #e3c3d3;
		stroke-dasharray: 3 3;
	}
	.tick {
		font: 700 12px var(--font-ui);
		fill: var(--ink-soft);
	}
	.ln {
		fill: none;
		stroke: var(--c);
		stroke-width: 4;
	}
	.pt {
		fill: var(--card);
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.src {
		margin: var(--s2) 0 0;
		font: 700 0.8125rem var(--font-ui);
		color: var(--ink-soft);
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
	}
</style>
