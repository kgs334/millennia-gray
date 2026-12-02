<script>
	// "Letters to the editor": the reader types why, and keywords that connect
	// to the data get stamped onto the letter as they type.
	import { flagKeywords } from "$data/lexicon.js";

	let { scenario, index, total, choice, onsubmit, onback } = $props();

	let why = $state("");
	const flags = $derived(flagKeywords(why));
	const chosen = $derived(scenario.options.find((o) => o.id === choice));
</script>

<div class="screen">
	<nav class="bar">
		<button class="text-btn" onclick={onback}>← Change my answer</button>
		<span class="kicker">Gray area {index + 1} of {total} · {scenario.title}</span>
	</nav>

	<form
		class="letters"
		onsubmit={(e) => {
			e.preventDefault();
			onsubmit({ why, flags });
		}}
	>
		<h2>Letters to the Editor</h2>
		<p class="dek">Tell us why. We’ll match your words to what the data says.</p>

		<div class="sheet" style="--area:{scenario.color}">
			<p class="salutation">Dear Editor,</p>
			<p class="said">On “{scenario.title},” my answer is: <b>{chosen.label}</b>.</p>
			<label for="why">My reason is…</label>
			<textarea id="why" rows="5" bind:value={why} placeholder="Type a sentence or two"></textarea>
			<p class="sign">Sincerely, a reader</p>

			<div class="stamps" aria-live="polite">
				{#each flags as f, i (f.key)}
					<span class="stamp" style="--c:{f.color}; --r:{(i % 2 ? 1 : -1) * (3 + i)}deg">
						{f.label}
						<small>{f.words.join(", ")}</small>
					</span>
				{/each}
			</div>
		</div>
		<p class="hint">
			{flags.length
				? "The stamps show values your words point to. Each one connects to a dataset on the next page."
				: "As you type, words that connect to our data get stamped on your letter."}
		</p>

		<button class="btn" type="submit">{why.trim() ? "Send my letter" : "Skip and see the data"}</button>
	</form>
</div>

<style>
	.letters {
		width: 100%;
		max-width: 720px;
		margin: 0 auto;
	}
	h2 {
		margin: 0;
		font: 900 clamp(2.4rem, 6vw, 3.75rem) / 1 var(--font-head);
		font-style: italic;
		text-align: center;
	}
	.dek {
		margin: 0.5rem 0 1.5rem;
		padding-bottom: 0.75rem;
		border-bottom: 4px double var(--rule);
		text-align: center;
		font-style: italic;
		color: var(--ink-soft);
	}
	.sheet {
		position: relative;
		padding: clamp(1.25rem, 4vw, 2.5rem);
		background: #fbf9f3;
		border-top: 8px solid var(--area);
		box-shadow:
			0 1px 0 #d8d2c2,
			6px 8px 0 -2px var(--paper-2),
			6px 8px 0 0 #cfc8b5;
		font-family: var(--font-type);
		transform: rotate(-0.6deg);
	}
	.salutation,
	.said,
	.sign {
		margin: 0 0 0.9rem;
		font-size: 1.05rem;
	}
	.said b {
		background: linear-gradient(transparent 55%, color-mix(in srgb, var(--area) 35%, transparent) 55%);
	}
	label {
		display: block;
		margin-bottom: 0.35rem;
		font-size: 1.05rem;
	}
	textarea {
		width: 100%;
		padding: 0.5rem 0.25rem;
		border: 0;
		border-radius: 0;
		background: repeating-linear-gradient(transparent 0 1.85rem, #b9c6d6 1.85rem calc(1.85rem + 1px));
		color: var(--ink);
		font: 1.15rem/1.85rem var(--font-type);
		resize: vertical;
		appearance: none;
	}
	.sign {
		margin-top: 0.9rem;
		text-align: right;
	}
	.stamps {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		min-height: 1rem;
	}
	.stamp {
		display: grid;
		padding: 4px 12px;
		border: 3px double var(--c);
		color: var(--c);
		font: 700 1rem/1.15 var(--font-ui);
		transform: rotate(var(--r));
		animation: thunk 220ms ease-out;
		mix-blend-mode: multiply;
	}
	.stamp small {
		font-weight: 500;
		font-size: 0.8125rem;
	}
	.hint {
		margin: 1.25rem 0;
		font: 0.9375rem var(--font-ui);
		color: var(--ink-soft);
	}
	@keyframes thunk {
		from {
			transform: rotate(var(--r)) scale(1.6);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stamp {
			animation: none;
		}
	}
</style>
