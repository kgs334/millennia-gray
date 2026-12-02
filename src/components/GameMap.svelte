<script>
	// A video-game-style map. The camera is zoomed in and follows a marker the
	// reader moves with the arrow keys / WASD, by tapping where to go, or with the
	// on-screen pad on touch screens. Locked areas block the way until their
	// required areas are done. Standing in an open gray area + Enter opens it.
	// When `reveal` is true, the camera pulls back to show the whole drawing.
	//
	// Works with any SVG that has region-1…region-N and a #reveal group.
	import { onMount } from "svelte";
	import { interpolate, easeCubicInOut, timer } from "d3";

	let {
		svgString,
		answers = [],
		colors = [],
		labels = [],
		locked = [],
		lockReasons = [],
		fresh = -1,
		reveal = false,
		zoom = 0.3, // share of the drawing's width the camera shows
		player = $bindable(null), // { x, y } in drawing coordinates; kept between screens
		insets = { top: 0, right: 0, bottom: 0, left: 0 }, // px kept clear of overlays at the zoom-out
		hudTop = 12, // px from the top where the HUD labels start (below any header)
		onopen = () => {}
	} = $props();

	const NS = "http://www.w3.org/2000/svg";

	let box; // outer container (focusable)
	let stage; // holds the main svg
	let miniStage;
	let arrowEl;

	let here = $state(-1); // region the player is standing in
	let bump = $state(""); // message when walking into a locked area
	let waypoint = $state(""); // name of the nearest open area
	let playing = $state(true);

	let svg, mini, playerG, miniDot, miniCam, badgeG;
	let world = [0, 0, 1000, 1000];
	let regions = []; // { el, miniEl, toLocal, center }
	let cam = { x: 0, y: 0, w: 300, h: 300 };
	let keys = new Set();
	let target = null;
	let heading = 0;
	let bumpTimer;
	let raf;
	let pos = { x: 0, y: 0 }; // live position; copied to `player` when leaving the map

	function el(name, attrs, parent) {
		const node = document.createElementNS(NS, name);
		for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
		parent?.appendChild(node);
		return node;
	}

	// ── print textures, sized to the camera ──────────────────────────
	function addPatterns(root) {
		const u = (world[2] * zoom) / 48;
		const defs = el("defs", {}, null);
		root.prepend(defs);
		const tile = (id, rotate = 0) => {
			const p = el("pattern", { id, width: u, height: u, patternUnits: "userSpaceOnUse", patternTransform: `rotate(${rotate})` }, defs);
			el("rect", { width: u, height: u, style: "fill: var(--paper)" }, p);
			return p;
		};
		const dots = (id, color, r) => {
			const p = tile(id);
			el("circle", { cx: u / 4, cy: u / 4, r: u * r, fill: color }, p);
			el("circle", { cx: (3 * u) / 4, cy: (3 * u) / 4, r: u * r, fill: color }, p);
		};
		dots("ga-gray", "#77767a", 0.3);
		dots("ga-locked", "#26262a", 0.4);
		colors.forEach((c, i) => {
			dots(`ga-${i}-1`, c, 0.27);
			const lines = tile(`ga-${i}-2`, 45);
			el("rect", { width: u * 0.42, height: u, fill: c }, lines);
			const hatch = tile(`ga-${i}-3`, 45);
			el("rect", { width: u * 0.3, height: u, fill: c }, hatch);
			el("rect", { width: u, height: u * 0.3, fill: c }, hatch);
		});
		// background grid so movement reads even over empty space
		const g = el("pattern", { id: "ga-grid", width: u * 4, height: u * 4, patternUnits: "userSpaceOnUse" }, defs);
		el("path", { d: `M ${u * 4} 0 L 0 0 0 ${u * 4}`, fill: "none", stroke: "var(--grid)", "stroke-width": u * 0.08 }, g);
	}

	function fillFor(i) {
		const a = answers[i];
		if (a) return colors[i];
		return locked[i] ? "url(#ga-locked)" : "url(#ga-gray)";
	}

	// ── geometry helpers ─────────────────────────────────────────────
	function inside(r, x, y) {
		const p = new DOMPoint(x, y).matrixTransform(r.toLocal);
		return r.el.isPointInFill(p);
	}
	function regionAt(x, y) {
		return regions.findIndex((r) => inside(r, x, y));
	}
	function blocked(x, y) {
		const i = regionAt(x, y);
		return i >= 0 && locked[i] && !answers[i] ? i : -1;
	}
	function setCamView() {
		svg.setAttribute("viewBox", [cam.x - cam.w / 2, cam.y - cam.h / 2, cam.w, cam.h].join(" "));
		miniCam?.setAttribute("x", cam.x - cam.w / 2);
		miniCam?.setAttribute("y", cam.y - cam.h / 2);
		miniCam?.setAttribute("width", cam.w);
		miniCam?.setAttribute("height", cam.h);
	}
	function sizeCamera() {
		const r = box.getBoundingClientRect();
		cam.w = world[2] * zoom;
		cam.h = cam.w * (r.height / Math.max(1, r.width));
	}
	function clampCam(x, y) {
		const pad = cam.w * 0.15;
		const minX = world[0] - pad + cam.w / 2;
		const maxX = world[0] + world[2] + pad - cam.w / 2;
		const minY = world[1] - pad + cam.h / 2;
		const maxY = world[1] + world[3] + pad - cam.h / 2;
		return {
			x: minX > maxX ? world[0] + world[2] / 2 : Math.min(maxX, Math.max(minX, x)),
			y: minY > maxY ? world[1] + world[3] / 2 : Math.min(maxY, Math.max(minY, y))
		};
	}

	// A point that is actually inside the shape, nearest its middle (a shape made
	// of separate pieces, like inkblot wings, can have an empty middle).
	function innerPoint(node) {
		const b = node.getBBox();
		const mid = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2);
		if (node.isPointInFill(mid)) return mid;
		let best = mid,
			bestD = Infinity;
		const n = 24;
		for (let i = 0; i <= n; i++)
			for (let j = 0; j <= n; j++) {
				const p = new DOMPoint(b.x + (b.width * i) / n, b.y + (b.height * j) / n);
				if (!node.isPointInFill(p)) continue;
				const d = Math.hypot(p.x - mid.x, p.y - mid.y);
				if (d < bestD) {
					bestD = d;
					best = p;
				}
			}
		return best;
	}

	// ── badges: numbers on open areas, padlocks on locked ones ───────
	function drawBadges() {
		if (!badgeG) return;
		badgeG.innerHTML = "";
		const ppu = (box?.clientWidth || 800) / (world[2] * zoom); // screen px per drawing unit
		const s = Math.max((world[2] * zoom) / 42, 15 / ppu);
		regions.forEach((r, i) => {
			if (answers[i]) return;
			const g = el("g", { transform: `translate(${r.center.x} ${r.center.y})` }, badgeG);
			if (locked[i]) {
				el("path", { d: `M ${-s * 0.6} ${-s * 0.2} v ${-s * 0.5} a ${s * 0.6} ${s * 0.6} 0 0 1 ${s * 1.2} 0 v ${s * 0.5}`, fill: "none", stroke: "var(--paper)", "stroke-width": s * 0.28 }, g);
				el("rect", { x: -s * 0.95, y: -s * 0.25, width: s * 1.9, height: s * 1.45, rx: s * 0.2, fill: "var(--paper)" }, g);
				el("circle", { cx: 0, cy: s * 0.45, r: s * 0.22, fill: "var(--ink)" }, g);
			} else {
				el("circle", { r: s * 1.1, fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": s * 0.15 }, g);
				const t = el("text", { "text-anchor": "middle", dy: "0.35em", "font-size": s * 1.3, "font-weight": 900, "font-family": "Anton, Impact, sans-serif", fill: "var(--ink)" }, g);
				t.textContent = i + 1;
			}
		});
	}

	// ── setup ────────────────────────────────────────────────────────
	onMount(() => {
		stage.innerHTML = svgString;
		svg = stage.querySelector("svg");
		svg.removeAttribute("width");
		svg.removeAttribute("height");
		svg.setAttribute("aria-hidden", "true");
		svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
		world = (svg.getAttribute("viewBox") || "0 0 1000 1000").split(/[\s,]+/).map(Number);
		addPatterns(svg);

		const rev = svg.querySelector("#reveal");
		const regionEls = [...svg.querySelectorAll("[id^='region-']")].sort(
			(a, b) => +a.id.split("-")[1] - +b.id.split("-")[1]
		);

		// grid behind everything, badges + player on top
		const gridRect = el("rect", { x: world[0] - world[2], y: world[1] - world[3], width: world[2] * 3, height: world[3] * 3, fill: "url(#ga-grid)", class: "grid-bg" }, null);
		svg.insertBefore(gridRect, svg.querySelector("defs").nextSibling);
		badgeG = el("g", { class: "badges", "pointer-events": "none" }, svg);

		// minimap: a copy of the drawing without the hidden picture
		mini = svg.cloneNode(true);
		mini.querySelector("#reveal")?.remove();
		mini.querySelector(".badges")?.remove();
		mini.querySelector(".grid-bg")?.remove();
		mini.setAttribute("viewBox", world.join(" "));
		miniStage.appendChild(mini);
		const miniRegions = [...mini.querySelectorAll("[id^='region-']")].sort(
			(a, b) => +a.id.split("-")[1] - +b.id.split("-")[1]
		);
		miniCam = el("rect", { fill: "none", stroke: "var(--ink)", "stroke-width": world[2] / 150 }, mini);
		miniDot = el("circle", { r: world[2] / 45, fill: "var(--night)", stroke: "var(--highlight)", "stroke-width": world[2] / 200 }, mini);

		// geometry: map each region's own coordinates to the drawing's
		svg.setAttribute("viewBox", world.join(" "));
		const rootInv = svg.getScreenCTM().inverse();
		regions = regionEls.map((node, i) => {
			const m = rootInv.multiply(node.getScreenCTM());
			const center = innerPoint(node).matrixTransform(m);
			node.classList.add("region");
			miniRegions[i]?.classList.add("region");
			return { el: node, miniEl: miniRegions[i], toLocal: m.inverse(), center };
		});

		// player marker
		const ppu = (box.clientWidth || 800) / (world[2] * zoom);
		const s = Math.max((world[2] * zoom) / 62, 13 / ppu); // stays tappable-size on small screens
		playerG = el("g", { class: "player", "pointer-events": "none" }, svg);
		el("circle", { r: s * 2.4, fill: "var(--highlight)", opacity: 0.35, class: "pulse" }, playerG);
		el("path", { d: `M ${s * 1.6} 0 L ${-s * 1.1} ${s * 1.15} L ${-s * 0.55} 0 L ${-s * 1.1} ${-s * 1.15} Z`, fill: "var(--night)", stroke: "var(--highlight)", "stroke-width": s * 0.3, "stroke-linejoin": "round" }, playerG);

		// start where the reader left off, or in the first area
		pos = player
			? { x: player.x, y: player.y }
			: { x: regions[0]?.center.x ?? world[0] + world[2] / 2, y: regions[0]?.center.y ?? world[1] + world[3] / 2 };
		sizeCamera();
		const c = clampCam(pos.x, pos.y);
		cam.x = c.x;
		cam.y = c.y;

		if (rev) rev.style.display = "none";

		paint();
		setCamView();
		playerG.setAttribute("transform", `translate(${pos.x} ${pos.y}) rotate(${heading})`);
		miniDot.setAttribute("cx", pos.x);
		miniDot.setAttribute("cy", pos.y);
		here = regionAt(pos.x, pos.y);

		const ro = new ResizeObserver(() => {
			sizeCamera();
			if (playing === true) setCamView();
		});
		ro.observe(box);

		if (reveal) startReveal();
		else {
			box.focus({ preventScroll: true });
			let last = performance.now();
			const loop = (now) => {
				const dt = Math.min(0.05, (now - last) / 1000);
				last = now;
				step(dt);
				raf = requestAnimationFrame(loop);
			};
			raf = requestAnimationFrame(loop);
		}

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			clearTimeout(bumpTimer);
		};
	});

	function paint() {
		regions.forEach((r, i) => {
			const f = fillFor(i);
			for (const node of [r.el, r.miniEl]) {
				if (!node) continue;
				node.setAttribute("fill", f);
				node.classList.toggle("done", !!answers[i]);
				node.classList.toggle("locked", !!locked[i] && !answers[i]);
				node.classList.toggle("fresh", i === fresh && !!answers[i]);
			}
		});
		drawBadges();
	}

	$effect(() => {
		answers;
		locked;
		if (regions.length) paint();
	});

	// ── movement ─────────────────────────────────────────────────────
	function step(dt) {
		let dx = 0,
			dy = 0;
		if (keys.has("left")) dx -= 1;
		if (keys.has("right")) dx += 1;
		if (keys.has("up")) dy -= 1;
		if (keys.has("down")) dy += 1;
		if (dx || dy) target = null;
		else if (target) {
			const tx = target.x - pos.x,
				ty = target.y - pos.y;
			const d = Math.hypot(tx, ty);
			if (d < world[2] / 300) target = null;
			else {
				dx = tx / d;
				dy = ty / d;
			}
		}

		if (dx || dy) {
			const len = Math.hypot(dx, dy);
			const speed = cam.w * 0.75;
			const vx = (dx / len) * speed * dt,
				vy = (dy / len) * speed * dt;
			heading = (Math.atan2(vy, vx) * 180) / Math.PI;
			let nx = Math.min(world[0] + world[2], Math.max(world[0], pos.x + vx));
			let ny = Math.min(world[1] + world[3], Math.max(world[1], pos.y + vy));
			const hit = blocked(nx, ny);
			if (hit >= 0) {
				// slide along the edge if we can
				if (blocked(nx, pos.y) < 0) ny = pos.y;
				else if (blocked(pos.x, ny) < 0) nx = pos.x;
				else {
					nx = pos.x;
					ny = pos.y;
					target = null;
				}
				showBump(hit);
			}
			pos.x = nx;
			pos.y = ny;
			const now = regionAt(nx, ny);
			if (now !== here) here = now;
		}

		// camera eases toward the player
		const c = clampCam(pos.x, pos.y);
		const k = 1 - Math.pow(0.0015, dt);
		cam.x += (c.x - cam.x) * k;
		cam.y += (c.y - cam.y) * k;
		setCamView();
		playerG.setAttribute("transform", `translate(${pos.x} ${pos.y}) rotate(${heading})`);
		miniDot.setAttribute("cx", pos.x);
		miniDot.setAttribute("cy", pos.y);
		updateWaypoint();
	}

	function showBump(i) {
		const msg = lockReasons[i] || "This area is locked.";
		if (bump !== msg) bump = msg;
		clearTimeout(bumpTimer);
		bumpTimer = setTimeout(() => (bump = ""), 1600);
	}

	// arrow on the edge of the screen pointing at the nearest open area
	function updateWaypoint() {
		let best = -1,
			bestD = Infinity;
		regions.forEach((r, i) => {
			if (answers[i] || locked[i]) return;
			const d = Math.hypot(r.center.x - pos.x, r.center.y - pos.y);
			if (d < bestD) {
				bestD = d;
				best = i;
			}
		});
		if (best < 0 || !arrowEl) return;
		const r = regions[best];
		const left = cam.x - cam.w / 2,
			top = cam.y - cam.h / 2;
		const inView = r.center.x > left && r.center.x < left + cam.w && r.center.y > top && r.center.y < top + cam.h;
		const name = inView ? "" : (labels[best] ?? `Area ${best + 1}`);
		if (waypoint !== name) waypoint = name;
		if (inView) return;
		const W = box.clientWidth,
			H = box.clientHeight;
		const sx = ((r.center.x - left) / cam.w) * W;
		const sy = ((r.center.y - top) / cam.h) * H;
		const ang = Math.atan2(sy - H / 2, sx - W / 2);
		const inset = 34;
		const t = Math.min(
			Math.abs((W / 2 - inset) / (Math.cos(ang) || 1e-6)),
			Math.abs((H / 2 - inset) / (Math.sin(ang) || 1e-6))
		);
		arrowEl.style.transform = `translate(${W / 2 + Math.cos(ang) * t}px, ${H / 2 + Math.sin(ang) * t}px) translate(-50%, -50%)`;
		arrowEl.style.setProperty("--ang", `${ang}rad`);
	}

	// ── input ────────────────────────────────────────────────────────
	const KEYMAP = {
		ArrowLeft: "left",
		ArrowRight: "right",
		ArrowUp: "up",
		ArrowDown: "down",
		a: "left",
		d: "right",
		w: "up",
		s: "down",
		A: "left",
		D: "right",
		W: "up",
		S: "down"
	};
	function typing() {
		const t = document.activeElement?.tagName;
		return t === "INPUT" || t === "SELECT" || t === "TEXTAREA";
	}
	function onkeydown(e) {
		if (playing !== true || typing()) return;
		const dir = KEYMAP[e.key];
		if (dir) {
			e.preventDefault();
			keys.add(dir);
			return;
		}
		const onMapOrPage = document.activeElement === box || document.activeElement === document.body;
		if ((e.key === "Enter" || e.key === " ") && onMapOrPage && canOpen) {
			e.preventDefault();
			open(here);
		}
	}
	function onkeyup(e) {
		const dir = KEYMAP[e.key];
		if (dir) keys.delete(dir);
	}
	function onpointerdown(e) {
		if (playing !== true || e.button > 0) return;
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
		target = { x: p.x, y: p.y };
		box.focus({ preventScroll: true });
	}
	function pad(dir, on) {
		if (on) keys.add(dir);
		else keys.delete(dir);
	}

	const canOpen = $derived(here >= 0 && !answers[here] && !locked[here]);

	function open(i) {
		player = { x: pos.x, y: pos.y };
		onopen(i);
	}

	// ── zoom-out reveal ──────────────────────────────────────────────
	function startReveal() {
		playing = false;
		const rev = svg.querySelector("#reveal");
		if (rev) {
			rev.style.display = "";
			rev.style.opacity = 0;
		}
		playerG?.setAttribute("opacity", 0);
		badgeG?.setAttribute("opacity", 0);
		const from = [cam.x - cam.w / 2, cam.y - cam.h / 2, cam.w, cam.h];
		const r = box.getBoundingClientRect();
		// fit the whole drawing in the part of the box not covered by overlays
		const ins = { top: 0, right: 0, bottom: 0, left: 0, ...insets };
		const availW = Math.max(80, r.width - ins.left - ins.right);
		const availH = Math.max(80, r.height - ins.top - ins.bottom);
		const scale = Math.min(availW / world[2], availH / world[3]) * 0.92; // px per unit
		const w = r.width / scale,
			h = r.height / scale;
		const to = [
			world[0] + world[2] / 2 - (ins.left + availW / 2) / scale,
			world[1] + world[3] / 2 - (ins.top + availH / 2) / scale,
			w,
			h
		];
		const interp = interpolate(from, to);
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			svg.setAttribute("viewBox", to.join(" "));
			if (rev) rev.style.opacity = 1;
			playing = "revealed";
			return;
		}
		const t = timer((elapsed) => {
			const k = Math.min(1, elapsed / 3200);
			svg.setAttribute("viewBox", interp(easeCubicInOut(k)).join(" "));
			if (rev) rev.style.opacity = Math.max(0, (k - 0.35) / 0.65);
			if (k === 1) {
				t.stop();
				playing = "revealed";
			}
		}, 900);
	}
</script>

<svelte:window {onkeydown} {onkeyup} onblur={() => keys.clear()} />

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	class="game"
	style:--hud-top="{hudTop}px"
	class:ended={playing !== true}
	bind:this={box}
	tabindex="0"
	role="application"
	aria-label="Map. Use the arrow keys to move and Enter to open a gray area."
	{onpointerdown}
>
	<div class="stage" bind:this={stage}></div>

	{#if playing === true}
		<div class="hud">
			<div class="minimap" bind:this={miniStage} aria-hidden="true"></div>

			{#if waypoint}
				<div class="waypoint" bind:this={arrowEl} aria-hidden="true">
					<span class="arrow"></span>
				</div>
				<p class="wp-label"><b>{waypoint}</b></p>
			{:else}
				<div class="waypoint hidden" bind:this={arrowEl}></div>
			{/if}

			<div class="prompt" aria-live="polite">
				{#if bump}
					<span class="msg locked-msg"><span class="lm">{bump}</span></span>
				{:else if canOpen}
					<span class="msg">
						<b>{labels[here]}</b>
						<button class="open" onclick={() => open(here)} onpointerdown={(e) => e.stopPropagation()}>
							Open <kbd>Enter</kbd>
						</button>
					</span>
				{/if}
			</div>

			<div class="dpad" aria-hidden="true">
				{#each [["up", "▲"], ["left", "◀"], ["right", "▶"], ["down", "▼"]] as [dir, glyph]}
					<button
						class="d-{dir}"
						tabindex="-1"
						onpointerdown={(e) => {
							e.stopPropagation();
							pad(dir, true);
						}}
						onpointerup={() => pad(dir, false)}
						onpointerleave={() => pad(dir, false)}
						onpointercancel={() => pad(dir, false)}>{glyph}</button
					>
				{/each}
			</div>
		</div>
	{:else}
		<div class="minimap gone" bind:this={miniStage}></div>
	{/if}
</div>

<style>
	.game {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		background: var(--paper);
		outline: none;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		cursor: crosshair;
	}
	.game:focus-visible {
		box-shadow: none;
	}
	.game.ended {
		box-shadow: none;
		cursor: default;
	}
	.stage,
	.stage :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
		color: var(--ink);
	}
	.stage :global(.region) {
		stroke: var(--paper);
		stroke-width: 4;
	}
	.stage :global(.region.locked) {
		stroke: var(--ink);
		stroke-dasharray: 10 8;
	}
	.stage :global(.region.fresh) {
		animation: ink-in 1100ms ease-out both;
	}
	.stage :global(.player .pulse) {
		animation: pulse 1.4s ease-in-out infinite;
		transform-box: fill-box;
		transform-origin: center;
	}
	.ended .stage :global(.grid-bg) {
		opacity: 0;
		transition: opacity 1.5s ease;
	}
	@keyframes ink-in {
		from {
			opacity: 0;
		}
	}
	@keyframes pulse {
		50% {
			transform: scale(1.5);
			opacity: 0.05;
		}
	}

	.hud {
		position: absolute;
		inset: 0;
		pointer-events: none;
		font-family: var(--font-ui);
	}
	.minimap {
		position: absolute;
		left: var(--gutter, 16px);
		bottom: var(--s2, 16px);
		width: clamp(84px, 16%, 150px);
		aspect-ratio: 1;
		border: 4px solid var(--ink);
		box-shadow: 0 0 0 4px var(--cyan);
		border-radius: 50%;
		background: var(--card);
		overflow: hidden;
		box-shadow: 6px 6px 0 rgb(0 0 0 / 0.25);
	}
	.minimap.gone {
		display: none;
	}
	.minimap :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
		padding: 10%;
	}
	.minimap :global(.region) {
		stroke: var(--paper);
		stroke-width: 6;
	}
	.waypoint {
		position: absolute;
		left: 0;
		top: 0;
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--cyan);
		border: 3px solid var(--ink);
	}
	.waypoint.hidden {
		display: none;
	}
	.arrow {
		width: 0;
		height: 0;
		border-left: 14px solid #fff;
		border-top: 8px solid transparent;
		border-bottom: 8px solid transparent;
		transform: rotate(var(--ang, 0rad));
	}
	.wp-label {
		position: absolute;
		top: var(--hud-top);
		left: 50%;
		transform: translateX(-50%);
		margin: 0;
		padding: 0;
		display: flex;
		white-space: nowrap;
		font: 700 0.95rem/1 var(--font-ui);
		box-shadow: 4px 4px 0 rgb(0 0 0 / 0.25);
	}
	.wp-label::before {
		content: "Next";
		padding: 7px 10px 5px;
		background: var(--yellow);
		color: var(--ink);
		font: 400 1rem/1 var(--font-head);
		text-transform: uppercase;
	}
	.wp-label {
		background: var(--cyan);
		color: #fff;
		border: 3px solid var(--ink);
	}
	.wp-label b {
		padding: 7px 10px 5px;
		font: 400 1rem/1 var(--font-head);
		text-transform: uppercase;
		color: #fff;
	}
	.prompt {
		position: absolute;
		left: 50%;
		bottom: var(--s3, 24px);
		transform: translateX(-50%);
		max-width: calc(100% - 2 * var(--s2, 16px));
	}
	.msg {
		display: inline-flex;
		align-items: stretch;
		background: var(--pink);
		color: #fff;
		border: 3px solid var(--ink);
		font: italic 400 1.5rem/1 var(--font-head);
		text-shadow: 2px 2px 0 var(--ink);
		text-transform: uppercase;
		white-space: nowrap;
		box-shadow: 6px 6px 0 rgb(0 0 0 / 0.25);
		animation: rise 200ms ease-out;
	}
	.msg > b {
		display: flex;
		align-items: center;
		padding: 4px var(--s2, 16px) 0;
		font-weight: 400;
	}
	.locked-msg {
		display: grid;
		white-space: normal;
		background: var(--yellow);
		color: var(--ink);
		font: 700 1rem/1.35 var(--font-ui);
		text-shadow: none;
		text-transform: none;
		max-width: 340px;
	}
	.locked-msg::before {
		content: "Under wraps!";
		padding: 5px 12px 3px;
		background: var(--red);
		color: #fff;
		font: 400 1.15rem/1.2 var(--font-head);
		text-transform: uppercase;
	}
	.lm {
		padding: 8px 12px 10px;
	}
	.open {
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: var(--s1, 8px);
		min-height: 48px;
		padding: 4px var(--s2, 16px) 0;
		border: 0;
		border-left: 3px solid var(--ink);
		background: var(--yellow);
		color: var(--ink);
		font: italic 400 1.4rem/1 var(--font-head);
		text-shadow: none;
		text-transform: uppercase;
		cursor: pointer;
	}
	kbd {
		padding: 2px 5px;
		border: 1.5px solid var(--ink);
		font: 700 0.75rem var(--font-ui);
		text-transform: none;
	}
	.dpad {
		position: absolute;
		right: var(--gutter, 16px);
		bottom: var(--s2, 16px);
		display: none;
		grid-template-columns: repeat(3, 46px);
		grid-template-rows: repeat(3, 46px);
		gap: 3px;
		pointer-events: auto;
	}
	.dpad button {
		border: 3px solid var(--ink);
		background: var(--yellow);
		color: var(--ink);
		font-size: 0.9rem;
		touch-action: none;
	}
	.dpad button:active {
		background: var(--pink);
		color: #fff;
	}
	.d-up {
		grid-area: 1 / 2;
	}
	.d-left {
		grid-area: 2 / 1;
	}
	.d-right {
		grid-area: 2 / 3;
	}
	.d-down {
		grid-area: 3 / 2;
	}
	@media (pointer: coarse) {
		.dpad {
			display: grid;
		}
		.prompt {
			bottom: auto;
			top: calc(var(--hud-top) + 44px);
		}
		kbd {
			display: none;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stage :global(.player .pulse),
		.stage :global(.region.fresh),
		.msg {
			animation: none;
		}
	}
</style>
