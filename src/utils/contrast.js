// Text color that reads on a given background hex: black on light inks, white on dark ones.
export function textOn(hex) {
	const n = parseInt(hex.replace("#", ""), 16);
	const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
		v /= 255;
		return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
	return L > 0.35 ? "#111111" : "#ffffff";
}
