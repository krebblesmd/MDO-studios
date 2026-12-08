// ScrollWorld: one persistent, full-viewport background that evolves with scroll.
// Native scroll (no hijacking) → page progress p (0…1), eased for fluid motion, which
// drives sky colour interpolation, star brightness, slow B&W photo crossfades with a
// gentle camera drift, and a reading scrim. Reverses naturally when scrolling up.
import { starfield } from './sky';
import { texture } from './collage';

type RGB = [number, number, number];
const hex = (h: string): RGB => { const v = parseInt(h.trim().slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const mix = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function scrollWorld(root: HTMLElement) {
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const css = getComputedStyle(document.documentElement);
	// keyframes at page progress 0, .3, .65, 1 (tokens in global.css)
	const stops = [0, 0.3, 0.65, 1];
	const keys = [0, 1, 2, 3].map((k) => (['a', 'b', 'c'] as const).map((c) => hex(css.getPropertyValue(`--w${k}-${c}`))));

	starfield(root.querySelector<HTMLCanvasElement>('.w-stars')!, 160);
	const photos = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-tex]')];
	const paint = () => photos.forEach((c, i) => texture(c.dataset.tex as 'city', 960, 600, 31 + i * 17, c));
	'requestIdleCallback' in window ? requestIdleCallback(paint) : setTimeout(paint, 200);

	let tp = 0, p = -1;
	const measure = () => { tp = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); };
	addEventListener('scroll', measure, { passive: true });
	addEventListener('resize', measure);
	measure();

	const set = (k: string, v: string) => root.style.setProperty(k, v);
	(function frame() {
		const prev = p;
		p = p < 0 || reduce ? tp : p + (tp - p) * 0.06;
		if (Math.abs(p - prev) > 1e-5) {
			let s = 0;
			while (s < stops.length - 2 && p > stops[s + 1]) s++;
			const t = smooth(clamp((p - stops[s]) / (stops[s + 1] - stops[s])));
			(['a', 'b', 'c'] as const).forEach((c, i) => set(`--sky-${c}`, mix(keys[s][i], keys[s + 1][i], t)));
			set('--p', p.toFixed(4));
			// photo A peaks around Work, photo B around About/Contact
			set('--ph-a', (smooth(clamp(p / 0.25)) * (1 - smooth(clamp((p - 0.45) / 0.2)))).toFixed(3));
			set('--ph-b', smooth(clamp((p - 0.5) / 0.25)).toFixed(3));
			set('--stars', (0.45 + 0.55 * smooth(clamp(p / 0.4)) - 0.35 * smooth(clamp((p - 0.85) / 0.15))).toFixed(3));
		}
		requestAnimationFrame(frame);
	})();
}
