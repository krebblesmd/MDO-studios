// Placeholder artwork generator: paints an abstract colour study onto a canvas
// so concepts have visual weight before Minh's real photos arrive.
// Swap for real images by giving an element `data-img="/path.jpg"`.

function rng(seed: number) {
	return () => {
		seed = (seed * 16807) % 2147483647;
		return (seed - 1) / 2147483646;
	};
}

export function hash(str: string) {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
	return Math.abs(h) || 1;
}

export function paint(canvas: HTMLCanvasElement, seedText: string, hues: number[], mono = false) {
	const ctx = canvas.getContext('2d')!;
	const { width: w, height: h } = canvas;
	const r = rng(hash(seedText));
	const [h1, h2 = h1 + 40] = hues;
	const sat = mono ? 0 : 70;

	const g = ctx.createLinearGradient(0, 0, w, h);
	g.addColorStop(0, `hsl(${h1} ${sat}% ${mono ? 20 : 30}%)`);
	g.addColorStop(1, `hsl(${h2} ${sat}% ${mono ? 75 : 60}%)`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, h);

	for (let i = 0; i < 7; i++) {
		const x = r() * w, y = r() * h, rad = (0.15 + r() * 0.45) * Math.max(w, h);
		const blob = ctx.createRadialGradient(x, y, 0, x, y, rad);
		const hue = r() > 0.5 ? h1 : h2;
		blob.addColorStop(0, `hsl(${hue} ${sat}% ${40 + r() * 50}% / .9)`);
		blob.addColorStop(1, `hsl(${hue} ${sat}% 50% / 0)`);
		ctx.fillStyle = blob;
		ctx.fillRect(0, 0, w, h);
	}

	// streak, like a brush stroke
	ctx.globalAlpha = 0.85;
	ctx.fillStyle = `hsl(${(h1 + 180) % 360} ${mono ? 0 : 85}% ${mono ? 92 : 55}%)`;
	ctx.beginPath();
	const sy = h * (0.3 + r() * 0.4);
	ctx.moveTo(0, sy);
	ctx.bezierCurveTo(w * 0.3, sy - h * 0.25 * r(), w * 0.6, sy + h * 0.3 * r(), w, sy - h * 0.1);
	ctx.lineTo(w, sy + h * 0.08);
	ctx.bezierCurveTo(w * 0.6, sy + h * 0.35, w * 0.3, sy + h * 0.05, 0, sy + h * 0.1);
	ctx.fill();
	ctx.globalAlpha = 1;

	// grain
	const img = ctx.getImageData(0, 0, w, h);
	for (let i = 0; i < img.data.length; i += 4) {
		const n = (r() - 0.5) * 38;
		img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
	}
	ctx.putImageData(img, 0, 0);
}

/** Paint every <canvas data-paint="seed" data-hues="20,200"> on the page. */
export function paintAll(root: ParentNode = document) {
	root.querySelectorAll<HTMLCanvasElement>('canvas[data-paint]').forEach((c) => {
		const hues = (c.dataset.hues ?? '20,200').split(',').map(Number);
		paint(c, c.dataset.paint!, hues, c.dataset.mono !== undefined);
	});
}
