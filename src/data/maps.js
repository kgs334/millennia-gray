// The map drawing. The SVG has region-1…region-5 (the gray areas) and a
// #reveal group that appears on the zoom-out at the end.
// When you've drawn your own, import it here in place of the TV placeholder.
import tv from "$svg/maps/tv.svg";

export const mapOptions = [
	{
		id: "tv",
		label: "TV test pattern",
		svg: tv,
		idea: "The areas are the color bars of an old test pattern. Zooming out reveals the TV set: the gray areas were what was on screen all along."
	}
];

// How much of the drawing the game camera shows at once (0.3 = 30% of its width).
// Smaller = more zoomed in = more exploring.
export const CAMERA_ZOOM = 0.32;

export const DEFAULT_MAP = "tv";

// Shows a draft dropdown under the map for comparing drawings. Turn it back on
// if you add more than one drawing to mapOptions.
export const SHOW_MAP_SWITCHER = false;
