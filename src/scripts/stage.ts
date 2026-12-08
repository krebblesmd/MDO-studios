// Shared engine for the "01 Work" column concepts.
// A tall scroll track holds a sticky full-screen stage. Scroll position becomes a
// continuous index `p` (0 … n-1) with gentle inertia; the pointer becomes mx/my (-1…1).
// Feng-shui pacing: slow, curved easing (no darting), idle "breath" of ~7 s.
export type StageState = {
	p: number;        // eased scroll index
	enter: number;    // 0 → 1 as the section rises out of the background
	mx: number; my: number; // eased pointer, -1 … 1
	hover: number;    // hovered entry or -1
	active: number;   // entry shown in the caption
	t: number;        // ms
	reduce: boolean;
};

export type Stage = {
	n: number;
	state: StageState;
	render?: (s: StageState) => void;
	setHover(i: number): void;
	goTo(i: number): void;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function initStage(root: HTMLElement): Stage {
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-i]')];
	const caption = root.querySelector<HTMLElement>('.caption')!;
	const field = (k: string) => caption.querySelector<HTMLElement>(`[data-c="${k}"]`)!;
	const n = buttons.length;

	const s: StageState = { p: 0, enter: 0, mx: 0, my: 0, hover: -1, active: -1, t: 0, reduce };
	let tp = 0, tmx = 0, tmy = 0, listHover = -1, visualHover = -1, running = false;

	const stage: Stage = {
		n, state: s,
		setHover(i) { visualHover = i; },
		goTo(i) {
			const r = root.getBoundingClientRect();
			const total = r.height - innerHeight;
			scrollTo({ top: scrollY + r.top + (i / (n - 1)) * total + 2, behavior: reduce ? 'auto' : 'smooth' });
		},
	};

	function measure() {
		const r = root.getBoundingClientRect();
		const total = Math.max(1, r.height - innerHeight);
		tp = clamp(-r.top / total, 0, 1) * (n - 1);
		s.enter = clamp(1 - r.top / innerHeight, 0, 1);
	}

	function show(i: number) {
		if (i === s.active) return;
		s.active = i;
		const d = buttons[i].dataset;
		field('n').textContent = String(i + 1).padStart(2, '0');
		field('name').textContent = d.name ?? '';
		field('role').textContent = d.role ?? '';
		field('note').textContent = d.note ?? '';
		field('years').textContent = d.years ?? '';
		buttons.forEach((b, j) => b.classList.toggle('on', j === i));
		caption.classList.remove('in');
		void caption.offsetWidth; // restart the reveal
		caption.classList.add('in');
	}

	function frame(t: number) {
		s.t = t;
		const k = reduce ? 1 : 0.075;
		s.p += (tp - s.p) * k;
		s.mx += (tmx - s.mx) * (reduce ? 0 : 0.05);
		s.my += (tmy - s.my) * (reduce ? 0 : 0.05);
		s.hover = listHover >= 0 ? listHover : visualHover;
		show(s.hover >= 0 ? s.hover : clamp(Math.round(s.p), 0, n - 1));
		stage.render?.(s);
		if (running) requestAnimationFrame(frame);
	}

	addEventListener('scroll', measure, { passive: true });
	addEventListener('resize', measure);
	addEventListener('pointermove', (e) => {
		tmx = (e.clientX / innerWidth) * 2 - 1;
		tmy = (e.clientY / innerHeight) * 2 - 1;
	}, { passive: true });

	buttons.forEach((b, i) => {
		b.addEventListener('pointerenter', () => (listHover = i));
		b.addEventListener('pointerleave', () => (listHover = -1));
		b.addEventListener('focus', () => (listHover = i));
		b.addEventListener('blur', () => (listHover = -1));
		b.addEventListener('click', () => stage.goTo(i));
	});

	// Only animate while the section is on (or near) screen.
	new IntersectionObserver(([e]) => {
		if (e.isIntersecting && !running) { running = true; measure(); requestAnimationFrame(frame); }
		else if (!e.isIntersecting) running = false;
	}, { rootMargin: '50% 0px' }).observe(root);

	measure();
	show(0);
	return stage;
}
