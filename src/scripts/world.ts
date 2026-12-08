// ScrollWorld state: one persistent background driven by native scroll (no hijacking).
// Page progress p (0…1), eased for fluid motion, drives the sky colours, the camera
// tilt (look up, then back down), the setting sun and the city lights at night.
// The values are written as CSS variables (for the static SVG fallback) and returned
// as a live object for the Three.js scene (src/scripts/scene3d.ts).
import { starfield } from './sky';

export type RGB = [number, number, number];
export type WorldState = {
	p: number; tilt: number; sun: number; lights: number;
	sky: [RGB, RGB, RGB]; // top, middle, horizon
	mx: number; my: number; // eased pointer, -1 … 1
	reduce: boolean;
};

const hex = (h: string): RGB => { const v = parseInt(h.trim().slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const lerpRGB = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t) as RGB;
const css = (c: RGB) => `rgb(${c.map(Math.round).join(' ')})`;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function scrollWorld(root: HTMLElement): WorldState {
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const styles = getComputedStyle(document.documentElement);
	const stops = [0, 0.3, 0.6, 1]; // sunset · looking up · night zenith · looking down at night
	const keys = [0, 1, 2, 3].map((k) => (['a', 'b', 'c'] as const).map((c) => hex(styles.getPropertyValue(`--w${k}-${c}`))));

	starfield(root.querySelector<HTMLCanvasElement>('.w-stars')!, 160);

	const s: WorldState = { p: 0, tilt: 0, sun: 1, lights: 0, sky: [keys[0][0], keys[0][1], keys[0][2]], mx: 0, my: 0, reduce };
	let tp = 0, p = -1, tmx = 0, tmy = 0;
	const measure = () => { tp = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); };
	addEventListener('scroll', measure, { passive: true });
	addEventListener('resize', measure);
	addEventListener('pointermove', (e) => { tmx = (e.clientX / innerWidth) * 2 - 1; tmy = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
	measure();

	const set = (k: string, v: number | string) => root.style.setProperty(k, String(v));
	(function frame() {
		const prev = p;
		p = p < 0 || reduce ? tp : p + (tp - p) * 0.07;
		if (!reduce) { s.mx += (tmx - s.mx) * 0.04; s.my += (tmy - s.my) * 0.04; }
		if (Math.abs(p - prev) > 1e-5) {
			let k = 0;
			while (k < stops.length - 2 && p > stops[k + 1]) k++;
			const t = smooth(clamp((p - stops[k]) / (stops[k + 1] - stops[k])));
			s.sky = [0, 1, 2].map((i) => lerpRGB(keys[k][i], keys[k + 1][i], t)) as WorldState['sky'];
			s.p = p;
			s.tilt = smooth(clamp(p / 0.4)) * (1 - smooth(clamp((p - 0.62) / 0.33)));
			s.sun = 1 - smooth(clamp(p / 0.3));
			s.lights = smooth(clamp((p - 0.5) / 0.3));
			(['a', 'b', 'c'] as const).forEach((c, i) => set(`--sky-${c}`, css(s.sky[i])));
			set('--tilt', s.tilt.toFixed(4)); set('--sun', s.sun.toFixed(3)); set('--lights', s.lights.toFixed(3));
		}
		requestAnimationFrame(frame);
	})();
	return s;
}
