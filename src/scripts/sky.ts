// Quiet twinkling star field drawn on a fixed full-screen canvas.
export function starfield(canvas: HTMLCanvasElement, count = 130) {
	const ctx = canvas.getContext('2d')!;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let stars: { x: number; y: number; r: number; p: number }[] = [];
	function size() {
		canvas.width = innerWidth * devicePixelRatio;
		canvas.height = innerHeight * devicePixelRatio;
		stars = Array.from({ length: count }, () => ({
			x: Math.random() * canvas.width,
			y: Math.random() * canvas.height * 0.6,
			r: Math.random() * 1.1 * devicePixelRatio,
			p: Math.random() * 6,
		}));
		if (reduce) draw(0);
	}
	function draw(t: number) {
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = '#f3ead8';
		for (const s of stars) {
			ctx.globalAlpha = reduce ? 0.45 : 0.25 + 0.3 * Math.sin(t / 1600 + s.p);
			ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
		}
		if (!reduce) requestAnimationFrame(draw);
	}
	size();
	addEventListener('resize', size);
	if (!reduce) requestAnimationFrame(draw);
}
