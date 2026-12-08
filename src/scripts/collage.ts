// Procedural textures for the architectural photo-collage (Concept D).
// They stand in for Minh's own photography: give a layer `data-img="/photo.jpg"`
// later and the real photo is used instead (rendered black & white by CSS).

function rng(seed: number) {
	return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amt: number, r: () => number) {
	const img = ctx.getImageData(0, 0, w, h);
	for (let i = 0; i < img.data.length; i += 4) {
		const n = (r() - 0.5) * amt;
		img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
	}
	ctx.putImageData(img, 0, 0);
}

function clouds(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number, top: number, bottom: number) {
	for (let i = 0; i < 60; i++) {
		const x = r() * w, y = top + r() * (bottom - top), rad = 20 + r() * 90;
		const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
		g.addColorStop(0, `rgba(255,255,255,${0.25 + r() * 0.4})`);
		g.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = g;
		ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
	}
}

/** Black-and-white skyline under a cloudy sky. */
function city(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
	const sky = ctx.createLinearGradient(0, 0, 0, h);
	sky.addColorStop(0, '#7c7c7c'); sky.addColorStop(0.45, '#bcbcbc'); sky.addColorStop(1, '#a6a6a6');
	ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
	clouds(ctx, w, h, r, 0, h * 0.5);

	const rows = [
		{ base: 0.55, maxH: 0.12, tone: [170, 195], win: false },
		{ base: 0.72, maxH: 0.2, tone: [120, 160], win: true },
		{ base: 1.0, maxH: 0.35, tone: [45, 95], win: true },
	];
	for (const row of rows) {
		let x = -10;
		while (x < w) {
			const bw = 10 + r() * (row.win ? 46 : 26);
			const bh = h * (0.03 + r() * row.maxH);
			const top = h * row.base - bh - (row === rows[2] ? h * 0.12 * r() : 0);
			const t = row.tone[0] + r() * (row.tone[1] - row.tone[0]);
			ctx.fillStyle = `rgb(${t},${t},${t})`;
			ctx.fillRect(x, top, bw, h - top);
			if (row.win) {
				ctx.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.2})`;
				for (let wy = top + 4; wy < h; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (r() > 0.35) ctx.fillRect(wx, wy, 2, 3);
			}
			// occasional spire
			if (r() > 0.94) { ctx.fillStyle = `rgb(${t},${t},${t})`; ctx.fillRect(x + bw / 2 - 1.5, top - bh * 0.8, 3, bh * 0.8); }
			x += bw + (r() > 0.7 ? 2 : 0);
		}
		// haze between rows
		const haze = ctx.createLinearGradient(0, h * row.base - h * 0.25, 0, h * row.base);
		haze.addColorStop(0, 'rgba(230,230,230,0)'); haze.addColorStop(1, 'rgba(230,230,230,.35)');
		ctx.fillStyle = haze; ctx.fillRect(0, 0, w, h);
	}
	ctx.filter = 'blur(0.6px)'; ctx.drawImage(ctx.canvas, 0, 0); ctx.filter = 'none';
	grain(ctx, w, h, 46, r);
}

/** Soft cloud study, pale. */
function sky(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
	const g = ctx.createLinearGradient(0, 0, w, h);
	g.addColorStop(0, '#5d5d5d'); g.addColorStop(1, '#cfcfcf');
	ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
	clouds(ctx, w, h, r, 0, h);
	clouds(ctx, w, h, r, h * 0.3, h);
	grain(ctx, w, h, 28, r);
}

/** Floor in one-point perspective (concrete slabs / planks). */
function floor(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
	ctx.fillStyle = '#8e8e8e'; ctx.fillRect(0, 0, w, h);
	const vx = w * 0.5, vy = -h * 0.6;
	const n = 14;
	for (let i = 0; i < n; i++) {
		const x0 = (i / n) * w * 2.4 - w * 0.7, x1 = ((i + 1) / n) * w * 2.4 - w * 0.7;
		const t = 95 + r() * 90;
		ctx.fillStyle = `rgb(${t},${t},${t})`;
		ctx.beginPath(); ctx.moveTo(vx + (x0 - vx) * 0.25, 0); ctx.lineTo(vx + (x1 - vx) * 0.25, 0);
		ctx.lineTo(x1, h); ctx.lineTo(x0, h); ctx.closePath(); ctx.fill();
	}
	ctx.strokeStyle = 'rgba(0,0,0,.25)';
	for (let y = 8; y < h; y *= 1.35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
	void vy;
	grain(ctx, w, h, 40, r);
}

/** Weathered terracotta / rust timber. */
function rust(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
	ctx.fillStyle = '#8f4a31'; ctx.fillRect(0, 0, w, h);
	for (let y = 0; y < h; y += 2) {
		ctx.fillStyle = `rgba(${r() > 0.5 ? '40,15,8' : '200,120,85'},${r() * 0.22})`;
		ctx.fillRect(0, y, w, 1 + r() * 3);
	}
	for (let x = 0; x < w; x += w / (5 + Math.floor(r() * 4))) { ctx.fillStyle = 'rgba(30,10,5,.35)'; ctx.fillRect(x, 0, 1.5, h); }
	grain(ctx, w, h, 30, r);
}

/** Sand-coloured disc texture (the "moon"). */
function moon(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
	ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 0, w, h);
	for (let i = 0; i < 40; i++) {
		const x = r() * w, y = r() * h, rad = 5 + r() * 40;
		ctx.fillStyle = `rgba(${r() > 0.5 ? '120,95,60' : '235,220,185'},${0.05 + r() * 0.12})`;
		ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
	}
	grain(ctx, w, h, 26, r);
}

const painters = { city, sky, floor, rust, moon };
export type Texture = keyof typeof painters;

/** Paint one placeholder texture onto a new (or given) canvas. */
export function texture(kind: Texture, w: number, h: number, seed = 1, c = document.createElement('canvas')) {
	c.width = w; c.height = h;
	painters[kind](c.getContext('2d', { willReadFrequently: true })!, w, h, rng(97 * seed + 13));
	return c;
}

export function paintCollage(root: ParentNode = document) {
	root.querySelectorAll<HTMLCanvasElement>('canvas[data-texture]').forEach((c, i) => {
		const fn = painters[c.dataset.texture as Texture];
		if (fn) fn(c.getContext('2d', { willReadFrequently: true })!, c.width, c.height, rng(97 * (i + 1) + Number(c.dataset.seed ?? 0)));
	});
}

/** Gentle depth parallax: layers with data-depth drift opposite the pointer. */
export function parallax(container: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
	const layers = [...container.querySelectorAll<HTMLElement>('[data-depth]')];
	let tx = 0, ty = 0, x = 0, y = 0;
	addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
	(function loop() {
		x += (tx - x) * 0.06; y += (ty - y) * 0.06;
		for (const l of layers) {
			const d = Number(l.dataset.depth);
			l.style.translate = `${-x * d}px ${-y * d}px`;
		}
		requestAnimationFrame(loop);
	})();
}
