// ─────────────────────────────────────────────────────────────────────────────
// PLACEHOLDER DATA. Every number here is made up so the charts move when you
// change a dropdown or slider. Swap getChartData() for a real lookup later, e.g.:
//
//   import antiheroes from "$data/antiheroes.csv";   // CSVs import directly
//   if (chart.id === "antiheroes-per-decade") return antiheroes.map(d => ({ label: d.decade, value: +d.count }));
//
// It must return [{ label, value }] in the order the chart should draw them.
// ─────────────────────────────────────────────────────────────────────────────

function hash(str) {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0) / 4294967295; // 0..1
}

/**
 * @param chart    a chart object from story.js
 * @param controls the scenario's controls array
 * @param values   current control values, e.g. { who: "A mother", income: 80 }
 */
export function getChartData(chart, controls = [], values = {}) {
	return chart.categories.map((label, i) => {
		let v = 20 + hash(chart.id + label) * 60;
		if (chart.type === "line") v = 15 + i * (50 / chart.categories.length) + hash(chart.id + label) * 20;
		if (chart.reacts) {
			for (const c of controls) {
				const val = values[c.id];
				if (c.type === "select") {
					v += (hash(chart.id + label + c.id + val) - 0.5) * 30;
				} else {
					const t = (val - c.min) / (c.max - c.min) - 0.5; // -0.5..0.5
					v += t * (hash(chart.id + label + c.id) - 0.5) * 60;
				}
			}
		}
		return { label, value: Math.round(Math.max(2, Math.min(98, v))) };
	});
}
