// Hover reveal (inspired by the detail on bizar.ro): a preview that "de-pixelates"
// into view, crosshair lines, and a live x/y readout. Mouse/trackpad only;
// respects prefers-reduced-motion.
import { paint } from './paint';
import '../styles/reveal.css';

export function initReveal(selector = '[data-reveal]') {
	if (!matchMedia('(pointer: fine)').matches) return;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

	const layer = document.createElement('div');
	layer.className = 'rv';
	layer.setAttribute('aria-hidden', 'true');
	layer.innerHTML = `
		<div class="rv-h"></div><div class="rv-v"></div>
		<div class="rv-card">
			<div class="rv-top"><span class="rv-title"></span><span class="rv-year"></span></div>
			<canvas width="280" height="180"></canvas>
			<div class="rv-bot"><span class="rv-sub"></span><span class="rv-xy"></span></div>
		</div>`;
	document.body.append(layer);

	const card = layer.querySelector<HTMLElement>('.rv-card')!;
	const hLine = layer.querySelector<HTMLElement>('.rv-h')!;
	const vLine = layer.querySelector<HTMLElement>('.rv-v')!;
	const out = layer.querySelector<HTMLCanvasElement>('canvas')!;
	const octx = out.getContext('2d')!;
	const src = document.createElement('canvas');
	src.width = out.width; src.height = out.height;
	const tiny = document.createElement('canvas');
	const tctx = tiny.getContext('2d')!;
	const q = (s: string) => layer.querySelector<HTMLElement>(s)!;

	let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, timers: number[] = [];

	function pixelate(size: number) {
		if (size <= 1) { octx.imageSmoothingEnabled = true; octx.drawImage(src, 0, 0); return; }
		tiny.width = Math.ceil(out.width / size); tiny.height = Math.ceil(out.height / size);
		tctx.drawImage(src, 0, 0, tiny.width, tiny.height);
		octx.imageSmoothingEnabled = false;
		octx.drawImage(tiny, 0, 0, tiny.width, tiny.height, 0, 0, out.width, out.height);
	}

	function show(el: HTMLElement) {
		const d = el.dataset;
		q('.rv-title').textContent = d.title ?? el.textContent?.trim() ?? '';
		q('.rv-year').textContent = d.year ?? '';
		q('.rv-sub').textContent = d.sub ?? '';
		paint(src, d.title ?? 'x', (d.hues ?? '20,200').split(',').map(Number), d.mono !== undefined);
		timers.forEach(clearTimeout); timers = [];
		const steps = reduce ? [1] : [36, 18, 9, 4, 2, 1];
		steps.forEach((s, i) => timers.push(window.setTimeout(() => pixelate(s), i * 55)));
		layer.classList.add('on');
	}

	function loop() {
		cx += (tx - cx) * (reduce ? 1 : 0.18);
		cy += (ty - cy) * (reduce ? 1 : 0.18);
		const flipX = cx > innerWidth - 340 ? -310 : 24;
		const flipY = cy > innerHeight - 260 ? -240 : 24;
		card.style.transform = `translate(${cx + flipX}px, ${cy + flipY}px)`;
		hLine.style.transform = `translateY(${ty}px)`;
		vLine.style.transform = `translateX(${tx}px)`;
		q('.rv-xy').textContent = `x ${String(Math.round(tx)).padStart(4, '0')}  y ${String(Math.round(ty)).padStart(4, '0')}`;
		raf = requestAnimationFrame(loop);
	}

	addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });

	document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
		el.addEventListener('pointerenter', (e) => {
			cx = tx = e.clientX; cy = ty = e.clientY;
			show(el);
			if (!raf) raf = requestAnimationFrame(loop);
		});
		el.addEventListener('pointerleave', () => {
			layer.classList.remove('on');
			cancelAnimationFrame(raf); raf = 0;
		});
	});
}
