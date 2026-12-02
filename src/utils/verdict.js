// The project's color logic: blue = let it slide, gray = the gray area, red = throw the book.
import { interpolateRgb } from "d3";

export const BLUE = "#2348c8";
export const GRAY = "#8c8b87";
export const RED = "#d42a2f";

const toBlue = interpolateRgb(GRAY, BLUE);
const toRed = interpolateRgb(GRAY, RED);

/** lean: -1 (lenient) … 0 (gray) … 1 (harsh) → color */
export function leanColor(lean = 0) {
	const t = Math.max(-1, Math.min(1, lean));
	return t < 0 ? toBlue(-t) : toRed(t);
}

export function leanLabel(lean = 0) {
	if (lean <= -0.6) return "Let it slide";
	if (lean < -0.15) return "Leaning lenient";
	if (lean <= 0.15) return "Right in the gray";
	if (lean < 0.6) return "Leaning harsh";
	return "Throw the book at them";
}

/** The reader's overall verdict across answered areas */
export function overall(answers, scenarios) {
	const leans = answers
		.map((a, i) => (a ? (scenarios[i].options[a.optionIndex].lean ?? 0) : null))
		.filter((v) => v !== null);
	const avg = leans.length ? leans.reduce((s, v) => s + v, 0) / leans.length : 0;
	const name = avg <= -0.34 ? "Blue" : avg >= 0.34 ? "Red" : "Millennia Gray";
	return { avg, name, color: leanColor(avg) };
}
