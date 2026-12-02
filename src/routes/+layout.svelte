<script>
	import "$styles/app.css";
	// Self-hosted open-source fonts (no outside requests needed)
	import "@fontsource/anton/latin-400.css";
	import "@fontsource/archivo-narrow/latin-500.css";
	import "@fontsource/archivo-narrow/latin-700.css";
	import "@fontsource/archivo-narrow/latin-700-italic.css";
	import "@fontsource/permanent-marker/latin-400.css";

	let { children } = $props();
</script>

<main id="content">
	{@render children?.()}
</main>
