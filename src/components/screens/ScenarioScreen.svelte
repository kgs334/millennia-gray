<script>
	// The scenario as a cover story on its own color. The reader picks an
	// answer by sliding along the heat bar, then locks it in.
	import Placeholder from "$components/Placeholder.svelte";
	import VerdictSlider from "$components/VerdictSlider.svelte";

	let { scenario, index, total, onchoose, onback } = $props();
	let picked = $state(null);
</script>

<div class="screen" style="--area:{scenario.color}">
	<div class="strap">
		<button class="text-btn" onclick={onback}>← Back to the map</button>
		<b>Story {index + 1} of {total}</b>
	</div>

	<div class="wrap">
		<article class="cover">
			<div class="photo-col">
				<div class="photo">
					<Placeholder
						label="Cover photo / illustration"
						note="Set illustration in story.js"
						src={scenario.illustration}
						alt={scenario.title}
					/>
					<div class="coverline">
						<span class="name-tag">{scenario.title}</span>
						<h2 class="cover-type">{scenario.headline}</h2>
					</div>
				</div>
				<span class="badge kick">{scenario.kicker}</span>
			</div>

			<div class="side">
				<div class="panel-box story">
					<span class="banner">The story</span>
					<p class="prompt">{scenario.prompt}</p>
				</div>

				<section class="panel-box meter">
					<h3 class="panel-title">The judge-o-meter</h3>
					<div class="meter-body">
						<VerdictSlider options={scenario.options} bind:value={picked} />
						<button class="btn lock" disabled={!picked} onclick={() => onchoose(picked)}>
							{picked ? "Lock in my verdict →" : "Pick a verdict first"}
						</button>
					</div>
				</section>
			</div>
		</article>
	</div>
</div>

<style>
	.cover {
		display: grid;
		grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		gap: var(--s4);
		align-items: start;
	}

	/* the cover photo */
	.photo-col {
		position: relative;
	}
	.photo {
		position: relative;
		aspect-ratio: 4 / 5;
		max-height: calc(100dvh - 44px - 2 * var(--s4));
		width: 100%;
		overflow: hidden;
		border: 6px solid #fff;
		box-shadow: 0 0 0 3px var(--ink), 8px 8px 0 3px var(--ink);
		background: #fff;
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
		padding-top: 24%;
		background:
			radial-gradient(circle, #00000022 1.4px, transparent 1.8px) 0 0 / 8px 8px,
			linear-gradient(160deg, #f3f3f3, #cfcfcf);
	}
	.photo :global(.ph .label),
	.photo :global(.ph .note) {
		background: transparent;
	}
	.kick {
		position: absolute;
		top: -18px;
		right: -18px;
		width: 120px;
		font-size: 1.15rem;
		transform: rotate(8deg);
	}
	.coverline {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: var(--s5) var(--s3) var(--s3);
		background: linear-gradient(transparent, rgb(0 0 0 / 0.55) 45%);
	}
	.name-tag {
		display: inline-block;
		margin-bottom: var(--s1);
		padding: 2px 8px 0;
		background: #fff;
		color: var(--ink);
		font: 400 1rem/1.3 var(--font-head);
		text-transform: uppercase;
	}
	h2 {
		margin: 0;
		font-size: clamp(2.4rem, 4.8vw, 4rem);
		line-height: 0.98;
		text-wrap: balance;
	}

	/* side column */
	.side {
		display: grid;
		gap: var(--s3);
	}
	.story {
		padding: var(--s2);
	}
	.prompt {
		margin: var(--s1) 0 0;
		font: 700 1.3rem/1.45 var(--font-text);
	}
	.meter-body {
		display: grid;
		gap: var(--s3);
		padding: var(--s2);
	}
	.lock {
		justify-self: start;
	}

	@media (max-width: 820px) {
		.cover {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--s4);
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
			width: 96px;
			font-size: 0.95rem;
			top: -12px;
			right: -6px;
		}
	}
</style>
