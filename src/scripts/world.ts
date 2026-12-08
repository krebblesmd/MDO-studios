// ScrollWorld: one persistent background driven by native scroll (no hijacking).
// Page progress p (0…1), eased for fluid motion, drives the sky colours, the camera
// tilt (look up, then back down), the setting sun and the city lights at night.
// Scrolling up plays it all in reverse.
import { starfield } from './sky';

type RGB = [number, number, number];
const hex = (h: string): RGB => { const v = parseInt(h.trim().slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const mix = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function scrollWorld(root: HTMLElement) {
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const css = getComputedStyle(document.documentElement);
	const stops = [0, 0.3, 0.6, 1]; // sunset · looking up · night zenith · looking down at night
	const keys = [0, 1, 2, 3].map((k) => (['a', 'b', 'c'] as const).map((c) => hex(css.getPropertyValue(`--w${k}-${c}`))));

	starfield(root.querySelector<HTMLCanvasElement>('.w-stars')!, 160);

	let tp = 0, p = -1;
	const measure = () => { tp = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); };
	addEventListener('scroll', measure, { passive: true });
	addEventListener('resize', measure);
	measure();

	const set = (k: string, v: number | string) => root.style.setProperty(k, String(v));
	(function frame() {
		const prev = p;
		p = p < 0 || reduce ? tp : p + (tp - p) * 0.07;
		if (Math.abs(p - prev) > 1e-5) {
			let s = 0;
			while (s < stops.length - 2 && p > stops[s + 1]) s++;
			const t = smooth(clamp((p - stops[s]) / (stops[s + 1] - stops[s])));
			(['a', 'b', 'c'] as const).forEach((c, i) => set(`--sky-${c}`, mix(keys[s][i], keys[s + 1][i], t)));
			set('--tilt', (smooth(clamp(p / 0.4)) * (1 - smooth(clamp((p - 0.62) / 0.33)))).toFixed(4));
			set('--sun', (1 - smooth(clamp(p / 0.3))).toFixed(3));
			set('--lights', smooth(clamp((p - 0.5) / 0.3)).toFixed(3));
		}
		requestAnimationFrame(frame);
	})();
}
