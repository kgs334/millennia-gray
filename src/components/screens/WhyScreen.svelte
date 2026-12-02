<script>
	// "Explain yourself!": the reader says why. Words that connect to the data
	// get highlighted and tagged, like the callouts pointing at a tabloid photo.
	import { flagKeywords } from "$data/lexicon.js";
	import { leanColor } from "$utils/verdict.js";

	let { scenario, index, total, choice, onsubmit, onback } = $props();

	let why = $state("");
	const flags = $derived(flagKeywords(why));
	const chosen = $derived(scenario.options.find((o) => o.id === choice));
	const tagOf = $derived(new Map(flags.flatMap((f) => f.words.map((w) => [w, f.label.split(" /")[0]]))));
	const pieces = $derived(why.split(/([A-Za-z']+)/));
</script>

<div class="screen" style="--area:{scenario.color}">
	<div class="strap">
		<button class="text-btn" onclick={onback}>← Change my verdict</button>
		<b>Story {index + 1} of {total} · {scenario.title}</b>
	</div>

	<div class="wrap">
		<form
			class="statement"
			onsubmit={(e) => {
				e.preventDefault();
				onsubmit({ why, flags });
			}}
		>
			<h2 class="cover-type">Explain yourself!</h2>
			<p class="voted">
				<span class="label">Your verdict</span>
				<b style:background={leanColor(chosen.lean ?? 0)}>{chosen.label}</b>
			</p>

			<section class="panel-box">
				<label for="why" class="panel-title">Tell us why</label>
				<textarea id="why" rows="4" bind:value={why} placeholder="Say it in a sentence or two…"></textarea>
			</section>

			<section class="panel-box tells" aria-live="polite">
				<h3 class="panel-title cyan">What gave you away</h3>
				<div class="tells-body">
					{#if flags.length}
						<p class="preview">
							{#each pieces as p}{#if tagOf.has(p.toLowerCase())}<mark>{p}</mark><span class="callout"
										>{tagOf.get(p.toLowerCase())}</span
									>{:else}{p}{/if}{/each}
						</p>
					{:else}
						<p class="hint">As you type, the words that connect to our data get highlighted and tagged here.</p>
					{/if}
				</div>
			</section>

			<button class="btn" type="submit">{why.trim() ? "Submit my statement" : "No comment, show me the data"} →</button>
		</form>
	</div>
</div>

<style>
	.statement {
		display: grid;
		gap: var(--s3);
		max-width: 800px;
		margin: 0 auto;
	}
	h2 {
		margin: 0;
		font-size: clamp(3.2rem, 9vw, 5.5rem);
		line-height: 0.95;
	}
	.voted {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		margin: 0;
	}
	.voted .label {
		padding: 6px 10px 2px;
		background: #fff;
		border: 3px solid var(--ink);
		border-right: 0;
		font: 400 1.1rem var(--font-head);
		text-transform: uppercase;
	}
	.voted b {
		padding: 6px 12px 2px;
		border: 3px solid var(--ink);
		color: #fff;
		font: italic 400 1.3rem var(--font-head);
		text-transform: uppercase;
		text-shadow: 2px 2px 0 var(--ink);
	}
	label.panel-title {
		display: block;
	}
	textarea {
		display: block;
		width: 100%;
		padding: var(--s2);
		border: 0;
		background: #fff;
		color: var(--ink);
		font: 700 1.3rem/1.45 var(--font-ui);
		resize: vertical;
		appearance: none;
	}
	textarea:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: -3px;
	}
	.panel-title.cyan {
		background: var(--cyan);
	}
	.tells-body {
		padding: var(--s2);
	}
	.preview {
		margin: 0;
		font: 700 1.3rem/2 var(--font-ui);
	}
	.preview mark {
		background: var(--yellow);
		color: inherit;
		padding: 0 3px;
	}
	.preview :global(.callout) {
		margin: 0 4px 0 2px;
	}
	.hint {
		margin: 0;
		font-weight: 700;
		color: var(--ink-soft);
	}
	.btn {
		justify-self: start;
	}
</style>
