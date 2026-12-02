<script>
	// "Explain yourself": the reader says why, and the words that connect to the
	// data get circled in red marker, the way gossip mags circled what gave a star away.
	import { flagKeywords } from "$data/lexicon.js";
	import { leanColor } from "$utils/verdict.js";

	let { scenario, index, total, choice, onsubmit, onback } = $props();

	let why = $state("");
	const flags = $derived(flagKeywords(why));
	const chosen = $derived(scenario.options.find((o) => o.id === choice));
	const flagged = $derived(new Set(flags.flatMap((f) => f.words)));
	const pieces = $derived(why.split(/([A-Za-z']+)/));
</script>

<div class="screen">
	<div class="strap">
		<button class="text-btn" onclick={onback}>← Change my answer</button>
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
			<h2>Explain yourself.</h2>
			<p class="voted">
				You said <b style:background={leanColor(chosen.lean ?? 0)}>{chosen.label}</b>. Everyone’s a critic. So why?
			</p>

			<div class="box">
				<label for="why" class="box-head">Your statement</label>
				<textarea id="why" rows="4" bind:value={why} placeholder="Say it in a sentence or two…"></textarea>
			</div>

			<section class="tells" aria-live="polite">
				<h3>What gave you away</h3>
				{#if flags.length}
					<p class="preview">
						{#each pieces as p}{#if flagged.has(p.toLowerCase())}<span class="circled">{p}</span>{:else}{p}{/if}{/each}
					</p>
					<ul class="tags">
						{#each flags as f (f.key)}
							<li><b>{f.label}</b> <span>{f.words.join(", ")}</span></li>
						{/each}
					</ul>
				{:else}
					<p class="hint">As you type, the words that connect to our data get circled here.</p>
				{/if}
			</section>

			<button class="btn" type="submit">{why.trim() ? "Submit my statement" : "No comment, show me the data"} →</button>
		</form>
	</div>
</div>

<style>
	.statement {
		max-width: 760px;
		margin: 0 auto;
	}
	h2 {
		margin: 0;
		font: 400 clamp(3.2rem, 9vw, 5.5rem) / 0.95 var(--font-head);
		text-transform: uppercase;
	}
	.voted {
		margin: var(--s2) 0 var(--s3);
		font: 700 1.3rem/1.5 var(--font-ui);
	}
	.voted b {
		padding: 2px 8px 0;
		color: #fff;
		font: 400 1.3rem var(--font-head);
		text-transform: uppercase;
	}
	.box {
		background: var(--card);
		box-shadow: 6px 6px 0 rgb(0 0 0 / 0.15);
	}
	.box-head {
		display: block;
		padding: var(--s1) var(--s2) 6px;
		background: var(--night);
		color: #fff;
		font: 400 1.3rem/1.1 var(--font-head);
		text-transform: uppercase;
	}
	textarea {
		display: block;
		width: 100%;
		padding: var(--s2);
		border: 0;
		background: var(--card);
		color: var(--ink);
		font: 700 1.3rem/1.45 var(--font-ui);
		resize: vertical;
		appearance: none;
	}
	textarea:focus-visible {
		outline: 3px solid var(--highlight);
		outline-offset: -3px;
	}
	.tells {
		margin: var(--s4) 0;
		padding-top: var(--s2);
		border-top: 3px solid var(--ink);
	}
	h3 {
		margin: 0 0 var(--s2);
		font: 400 1.4rem/1 var(--font-head);
		text-transform: uppercase;
	}
	.preview {
		margin: 0 0 var(--s2);
		font: 700 1.3rem/1.9 var(--font-ui);
	}
	.tags {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--s1);
	}
	.tags li {
		padding: 6px 12px 4px;
		background: var(--night);
		color: #fff;
		font: 700 0.9rem var(--font-ui);
		animation: pop 200ms ease-out;
	}
	.tags b {
		font: 400 1.05rem var(--font-head);
		text-transform: uppercase;
		margin-right: 4px;
	}
	.tags span {
		color: #c9c9c9;
	}
	.hint {
		margin: 0;
		font: 400 1.15rem var(--font-hand);
		color: var(--ink-soft);
	}
	@keyframes pop {
		from {
			transform: scale(0.7);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tags li {
			animation: none;
		}
	}
</style>
