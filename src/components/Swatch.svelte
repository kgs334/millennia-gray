<script>
	// Small square showing an ink color in one of the four print textures:
	// k = 0 solid, 1 dots, 2 lines, 3 crosshatch (same order as the map).
	let { color = "var(--ink)", k = 0, size = 22 } = $props();

	const bg = $derived(
		[
			color,
			`radial-gradient(circle, ${color} 32%, transparent 36%) 0 0 / 6px 6px`,
			`repeating-linear-gradient(45deg, ${color} 0 2px, transparent 2px 5px)`,
			`repeating-linear-gradient(45deg, ${color} 0 1.5px, transparent 1.5px 5px), repeating-linear-gradient(-45deg, ${color} 0 1.5px, transparent 1.5px 5px)`
		][Math.min(3, k)]
	);
</script>

<span class="sw" style:background={bg} style:width="{size}px" style:height="{size}px" aria-hidden="true"></span>

<style>
	.sw {
		display: inline-block;
		flex: none;
		border: 1.5px solid var(--ink);
		background-color: var(--paper);
	}
</style>
