<script>
	import "$styles/app.css";
	// Self-hosted open-source fonts (no outside requests needed)
	import "@fontsource/abril-fatface/latin-400.css";
	import "@fontsource/playfair-display/latin-700.css";
	import "@fontsource/playfair-display/latin-900.css";
	import "@fontsource/playfair-display/latin-700-italic.css";
	import "@fontsource/playfair-display/latin-900-italic.css";
	import "@fontsource/old-standard-tt/latin-400.css";
	import "@fontsource/old-standard-tt/latin-400-italic.css";
	import "@fontsource/old-standard-tt/latin-700.css";
	import "@fontsource/archivo-narrow/latin-500.css";
	import "@fontsource/archivo-narrow/latin-700.css";
	import "@fontsource/special-elite/latin-400.css";
	import "@fontsource/shrikhand/latin-400.css";
	import "@fontsource/yellowtail/latin-400.css";
	import "@fontsource/anton/latin-400.css";

	let { children } = $props();
</script>

<main id="content">
	{@render children?.()}
</main>
