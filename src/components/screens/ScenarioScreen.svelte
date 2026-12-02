<script>
	// The scenario as a gossip-weekly cover story. The reader is put in the
	// judge's seat: every answer sits somewhere between "let it slide" (blue)
	// and "throw the book" (red), and that color is what fills the map.
	import Placeholder from "$components/Placeholder.svelte";
	import VerdictScale from "$components/VerdictScale.svelte";
	import { leanColor } from "$utils/verdict.js";

	let { scenario, index, total, onchoose, onback } = $props();
	const LETTERS = ["A", "B", "C", "D"];
</script>

<div class="screen">
	<div class="strap">
		<button class="text-btn" onclick={onback}>← Back to the map</button>
		<b>Story {index + 1} of {total}</b>
	</div>

	<div class="wrap">
		<article class="cover">
			<div class="photo">
				<Placeholder
					label="Cover photo / illustration"
					note="Set illustration in story.js"
					src={scenario.illustration}
					alt={scenario.title}
				/>
				<span class="scrawl kick">{scenario.kicker}</span>
				<div class="coverline">
					<span class="banner">{scenario.title}</span>
					<h2>{scenario.headline}</h2>
				</div>
			</div>

			<div class="side">
				<p class="prompt">{scenario.prompt}</p>

				<div class="poll" role="group" aria-label="Your verdict">
					<div class="poll-head">
						<h3>You be the judge</h3>
						<VerdictScale ticks={scenario.options.map((o) => o.lean ?? 0)} />
					</div>
					<div class="choices">
						{#each scenario.options as opt, k}
							<button class="choice" style="--lean:{leanColor(opt.lean ?? 0)}" onclick={() => onchoose(opt.id)}>
								<span class="letter" aria-hidden="true">{LETTERS[k]}</span>
								<span class="text">{opt.label}</span>
							</button>
						{/each}
					</div>
				</div>
				<p class="note">Your answer’s color, from blue to red, is what fills this area of the map.</p>
			</div>
		</article>
	</div>
</div>

<style>
	.cover {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: var(--s4);
		align-items: start;
	}

	/* the "cover photo" */
	.photo {
		position: relative;
		aspect-ratio: 4 / 5;
		max-height: calc(100dvh - 44px - 2 * var(--s4));
		width: 100%;
		overflow: hidden;
		background: var(--paper-2);
		box-shadow: 8px 8px 0 rgb(0 0 0 / 0.18);
	}
	.photo :global(.ph),
	.photo :global(.art) {
		position: absolute;
		inset: 0;
		border: 0;
		border-radius: 0;
		object-fit: cover;
	}
	.photo :global(.ph) {
		place-content: start center;
		padding-top: 26%;
		background:
			radial-gradient(circle, #00000026 1.4px, transparent 1.8px) 0 0 / 8px 8px,
			linear-gradient(160deg, #bdbcb6, #8f8e89);
	}
	.photo :global(.ph .label),
	.photo :global(.ph .note) {
		background: transparent;
	}
	.kick {
		position: absolute;
		top: var(--s3);
		right: var(--s3);
		padding: 4px 10px;
		background: var(--card);
		font-size: 1.6rem;
		transform: rotate(6deg);
		box-shadow: 3px 3px 0 rgb(0 0 0 / 0.2);
	}
	.coverline {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: var(--s5) var(--s3) var(--s3);
		background: linear-gradient(transparent, rgb(20 20 22 / 0.85) 40%);
	}
	h2 {
		margin: var(--s1) 0 0;
		color: #fff;
		font: 400 clamp(2.4rem, 4.8vw, 4rem) / 0.95 var(--font-head);
		text-transform: uppercase;
		text-wrap: balance;
	}

	/* side column */
	.side {
		display: grid;
		gap: var(--s3);
	}
	.prompt {
		margin: 0;
		font: 700 1.35rem/1.45 var(--font-text);
	}
	.poll {
		background: var(--card);
		box-shadow: 6px 6px 0 rgb(0 0 0 / 0.15);
	}
	.poll-head {
		padding: var(--s2) var(--s2) 12px;
		background: var(--night);
		color: #fff;
	}
	.poll-head h3 {
		margin: 0;
		font: 400 1.6rem/1.1 var(--font-head);
		text-transform: uppercase;
	}
	.poll-head :global(.ends) {
		color: #bdbdbd;
	}
	.poll-head :global(.tick) {
		background: #fff;
	}
	.choices {
		display: grid;
	}
	.choice {
		display: flex;
		align-items: center;
		gap: var(--s2);
		width: 100%;
		min-height: 60px;
		padding: var(--s1) var(--s2) var(--s1) 0;
		border: 0;
		border-radius: 0;
		border-top: 1px solid var(--paper-2);
		background: var(--card);
		color: var(--ink);
		font: 700 1.15rem/1.25 var(--font-ui);
		text-align: left;
		cursor: pointer;
		transition: background 120ms ease;
	}
	.choice:first-child {
		border-top: 0;
	}
	.choice:hover {
		background: color-mix(in srgb, var(--lean) 16%, var(--card));
	}
	.letter {
		flex: none;
		display: grid;
		place-items: center;
		align-self: stretch;
		width: 48px;
		margin: calc(-1 * var(--s1)) 0;
		padding-top: 3px;
		background: var(--lean);
		color: #fff;
		font: 400 1.5rem var(--font-head);
	}
	.note {
		margin: 0;
		font: 400 1.1rem/1.3 var(--font-hand);
		color: var(--ink-soft);
	}

	@media (max-width: 820px) {
		.cover {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--s3);
		}
		.photo {
			aspect-ratio: 1;
		}
		.photo :global(.ph) {
			padding-top: 14%;
		}
		h2 {
			font-size: clamp(2rem, 9vw, 2.6rem);
		}
		.coverline {
			padding: var(--s4) var(--s2) var(--s2);
		}
		.kick {
			top: var(--s2);
			right: var(--s2);
			font-size: 1.25rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.choice {
			transition: none;
		}
	}
</style>
