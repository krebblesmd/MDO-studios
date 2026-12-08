// The "monument": Minh's signature 3D element (bizar.ro-inspired), built from the hero's
// language — rust timber, sand moon, light beam, a glass pane and two B&W photo fragments.
// One part per Work entry. Scroll assembles it (hero → Work), turns it through the
// entries (Work), then lets it recede into the night (About / Contact).
//
// Shapes:  gate  — a moon gate (feng-shui garden portal): timber arcs framing the moon
//          orbit — timber slabs orbiting the moon on a tilted ring
//          stair — a spiral stair of timber steps rising through a shaft of light
// Modes:   front — element already stands in the hero, half-assembled
//          blend — hero collage dissolves into the element as you scroll
import {
	WebGLRenderer, Scene, PerspectiveCamera, AmbientLight, DirectionalLight, PointLight, Group, Mesh,
	BoxGeometry, TorusGeometry, SphereGeometry, PlaneGeometry, CylinderGeometry, MeshStandardMaterial,
	MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Raycaster, Vector2, AdditiveBlending, DoubleSide,
	type BufferGeometry,
} from 'three';
import { texture } from './collage';
import type { Stage } from './stage';

export type Shape = 'gate' | 'orbit' | 'stair';
export type Mode = 'front' | 'blend';
type T = { x: number; y: number; z: number; rx: number; ry: number; rz: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

export function monument(host: HTMLElement, stage: Stage, shape: Shape, mode: Mode) {
	const reduce = stage.state.reduce;
	const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	renderer.outputColorSpace = SRGBColorSpace;
	host.append(renderer.domElement);

	const scene = new Scene();
	const camera = new PerspectiveCamera(30, 1, 0.1, 100);
	scene.add(new AmbientLight(0x8d93ad, 0.7));
	const key = new DirectionalLight(0xf2dfb8, 2.2); key.position.set(4, 6, 6); scene.add(key);
	const rim = new DirectionalLight(0x7183c0, 1.1); rim.position.set(-6, -3, -4); scene.add(rim);

	const tex = (c: HTMLCanvasElement) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
	const root = new Group(); scene.add(root); // scroll phase transform
	const rig = new Group(); root.add(rig);    // cursor tilt + idle breath

	// ---- shared pieces (from the hero collage) ----
	const moonMat = new MeshStandardMaterial({ map: tex(texture('moon', 256, 256, 4)), emissive: 0xc9b48a, emissiveIntensity: 0.22, roughness: 1, transparent: true });
	const moon = new Mesh(new SphereGeometry(1, 48, 32), moonMat);
	const glow = new PointLight(0xf2dfb8, 3, 8); moon.add(glow);
	const beamMat = new MeshBasicMaterial({ color: 0xd6c19c, transparent: true, opacity: 0.1, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
	const beam = new Mesh(new CylinderGeometry(0.22, 1.5, 7, 40, 1, true), beamMat);
	const paneMat = new MeshStandardMaterial({ color: 0xeee7d9, transparent: true, opacity: 0.09, roughness: 0.15, depthWrite: false, side: DoubleSide });
	const pane = new Mesh(new PlaneGeometry(1.5, 3.8), paneMat);
	const photos = [0, 1].map((i) => new Mesh(new PlaneGeometry(1.8, 1.2), new MeshStandardMaterial({
		map: tex(texture(i ? 'sky' : 'city', 512, 340, 9 + i)), roughness: 0.85, transparent: true, side: DoubleSide,
	})));
	rig.add(moon, beam, pane, ...photos);
	const shared: { opacity: number }[] = [moonMat, beamMat, paneMat, ...photos.map((p) => p.material as MeshStandardMaterial)];
	const sharedBase = [1, 0.1, 0.09, 0.85, 0.85];

	// ---- parts: one per Work entry ----
	const n = stage.n;
	const step = TAU / n;
	let geo: BufferGeometry;
	if (shape === 'gate') geo = new TorusGeometry(2.2, 0.3, 6, 20, step - 0.08);
	else if (shape === 'orbit') geo = new BoxGeometry(1.6, 0.24, 0.9);
	else geo = new BoxGeometry(0.85, 0.17, 1.9);

	const parts = Array.from({ length: n }, (_, i) => {
		const mat = new MeshStandardMaterial({
			map: tex(texture('rust', 512, 96, i + 3)), roughness: 0.9, metalness: 0.05,
			transparent: true, emissive: 0x6b3a22, emissiveIntensity: 0,
		});
		const mesh = new Mesh(geo, mat);
		mesh.userData.i = i;
		rig.add(mesh);
		const a = i * 2.4;
		const scatter: T = { x: Math.cos(a) * 4.6, y: Math.sin(a) * 3.0, z: -4 - (i % 3) * 1.6, rx: i * 1.3, ry: i * 0.7, rz: i * 0.9 };
		return { mesh, mat, i, slide: 0, act: 0, scatter };
	});

	// ---- shape layouts: where part i sits at scroll index p ----
	const tau = 0.32; // orbit tilt
	function formed(i: number, p: number, slide: number): T {
		if (shape === 'gate') {
			const mid = Math.PI / 2 - (i - p) * step;
			const r = slide * 0.45;
			return { x: Math.cos(mid) * r, y: Math.sin(mid) * r, z: slide * 0.5, rx: 0, ry: 0, rz: mid - (step - 0.08) / 2 };
		}
		if (shape === 'orbit') {
			const phi = (i - p) * step;
			const R = 3.1 + slide * 0.6;
			const x = Math.sin(phi) * R, z = Math.cos(phi) * R;
			return { x, y: -z * Math.sin(tau) + slide * 0.35, z: z * Math.cos(tau), rx: tau, ry: phi, rz: 0 };
		}
		const phi = (i - p) * 0.8; // stair
		const R = 1.25 + slide * 0.5;
		return { x: Math.sin(phi) * R, y: (i - p) * 0.62 - 0.3, z: Math.cos(phi) * R, rx: 0, ry: phi, rz: 0 };
	}

	if (shape === 'gate') {
		moon.position.set(0, 0, -1.6); moon.scale.setScalar(1.0);
		beam.position.set(0, -3.6, -1.6);
		pane.position.set(2.1, -0.5, -0.7); pane.rotation.y = -0.35;
		photos[0].position.set(-3.1, 1.4, -2.4); photos[1].position.set(3.3, 2.0, -3.0); photos[1].scale.setScalar(0.8);
	} else if (shape === 'orbit') {
		moon.scale.setScalar(1.25);
		beam.position.set(0, -3.6, 0);
		pane.position.set(1.0, 0.3, -1.4); pane.rotation.y = -0.4;
		photos[0].position.set(-3.6, 1.8, -2.6); photos[1].position.set(3.5, -1.9, -2.2); photos[1].scale.setScalar(0.8);
		const ring = new Mesh(new TorusGeometry(3.1, 0.01, 6, 160), new MeshBasicMaterial({ color: 0xd6c19c, transparent: true, opacity: 0.35 }));
		ring.rotation.x = Math.PI / 2 + tau;
		rig.add(ring);
		shared.push(ring.material as MeshBasicMaterial); sharedBase.push(0.35);
	} else {
		moon.position.set(0, 3.5, -0.4); moon.scale.setScalar(0.85);
		beam.geometry = new CylinderGeometry(0.45, 0.6, 11, 40, 1, true); beam.position.set(0, -1.6, 0);
		pane.position.set(-2.4, 0.4, -1.2); pane.rotation.y = 0.4;
		photos[0].position.set(-3.2, 2.2, -2.6); photos[1].position.set(3.0, -1.4, -2.2); photos[1].scale.setScalar(0.8);
	}

	// ---- input ----
	const ray = new Raycaster();
	const ndc = new Vector2();
	let mx = 0, my = 0, tmx = 0, tmy = 0, hovered = -1;
	addEventListener('pointermove', (e) => {
		tmx = (e.clientX / innerWidth) * 2 - 1; tmy = (e.clientY / innerHeight) * 2 - 1;
		ndc.set(tmx, -tmy);
	}, { passive: true });
	addEventListener('click', (e) => {
		if (hovered >= 0 && !(e.target as Element).closest('a, button')) stage.goTo(hovered);
	});

	// ---- blend mode: the hero collage drifts in and dissolves into the element ----
	const art = document.querySelector<HTMLElement>('.hero .art');
	const layers = mode === 'blend' && art ? [...art.querySelectorAll<HTMLElement>('.l')] : [];
	let pulls: [number, number][] = [];
	function measurePulls() {
		if (!art) return;
		const a = art.getBoundingClientRect();
		pulls = layers.map((l) => { const r = l.getBoundingClientRect(); return [a.left + a.width / 2 - (r.left + r.width / 2), a.top + a.height / 2 - (r.top + r.height / 2)]; });
	}
	layers.forEach((l) => (l.style.transition = 'none'));

	// ---- scroll phases ----
	const work = document.getElementById('work')!;
	let A = 0, B = 0;
	function phases() {
		const top = work.offsetTop, end = top + work.offsetHeight - innerHeight;
		return [clamp(scrollY / Math.max(1, top * 0.92)), clamp((scrollY - end) / innerHeight)];
	}

	function size() {
		renderer.setSize(innerWidth, innerHeight, false);
		camera.aspect = innerWidth / innerHeight;
		camera.position.set(0, 0, camera.aspect < 0.9 ? 23 : 15);
		camera.updateProjectionMatrix();
		measurePulls();
	}
	size();
	addEventListener('resize', size);

	(function frame(t: number) {
		const [tA, tB] = phases();
		const k = reduce ? 1 : 0.07;
		A += (tA - A) * k; B += (tB - B) * k;
		mx += (tmx - mx) * (reduce ? 0 : 0.045); my += (tmy - my) * (reduce ? 0 : 0.045);
		const s = stage.state;
		const narrow = camera.aspect < 0.9;
		const eA = smooth(A);

		// where the element sits: hero spot → centre stage → receding into the night
		const hx = narrow ? 0 : 2.7, hy = narrow ? -2.9 : -0.2, hs = narrow ? 0.72 : 0.88;
		root.position.set(lerp(hx, 0, eA), lerp(hy, 0, eA) + B * 1.4, -B * 5);
		root.scale.setScalar(lerp(hs, 1, eA));
		rig.rotation.set(my * 0.16 + (shape === 'stair' ? 0.08 : 0), mx * 0.42 + (shape === 'stair' ? -0.3 : 0), 0);
		rig.position.y = reduce ? 0 : Math.sin(t / 1700) * 0.08;

		const f = mode === 'front' ? 0.68 + 0.32 * A : A; // how assembled
		const fade = 1 - 0.68 * smooth(B);
		const sharedVis = (mode === 'front' ? 1 : smooth(clamp(A * 1.5))) * fade;
		shared.forEach((m, i) => (m.opacity = sharedBase[i] * sharedVis));

		for (const pt of parts) {
			const fi = smooth(clamp(f * 1.3 - pt.i * 0.045));
			pt.slide += ((hovered === pt.i ? 1 : 0) - pt.slide) * (reduce ? 1 : 0.1);
			pt.act += ((s.active === pt.i && A > 0.85 ? 1 : 0) - pt.act) * (reduce ? 1 : 0.08);
			const to = formed(pt.i, s.p, Math.max(pt.slide, pt.act * 0.35));
			const sc = pt.scatter, m = pt.mesh;
			const bob = reduce ? 0 : Math.sin(t / 1300 + pt.i * 1.1) * 0.05 * (1 - fi * 0.5);
			m.position.set(lerp(sc.x, to.x, fi), lerp(sc.y, to.y, fi) + bob, lerp(sc.z, to.z, fi));
			m.rotation.set(lerp(sc.rx, to.rx, fi), lerp(sc.ry, to.ry, fi), lerp(sc.rz, to.rz, fi));
			const far = shape !== 'stair' ? 1 : 1 - smooth(clamp((Math.abs(pt.i - s.p) - 2.2) / 1.5));
			pt.mat.opacity = (mode === 'front' ? clamp(0.25 + fi) : smooth(clamp(fi * 1.4))) * far * fade;
			m.visible = pt.mat.opacity > 0.01;
			pt.mat.emissiveIntensity = pt.act * 0.55 + pt.slide * 0.3;
		}

		// blend: collage layers pull toward the centre and dissolve as the element forms
		if (layers.length) {
			const c = smooth(clamp(A * 1.5));
			layers.forEach((l, i) => {
				const [dx, dy] = pulls[i] ?? [0, 0];
				l.style.opacity = String(1 - c);
				l.style.transform = `translate(${dx * c * 0.6}px, ${dy * c * 0.6}px) scale(${1 - 0.3 * c})`;
			});
		}

		// hover: only once the element is fully on stage
		let h = -1;
		if (A > 0.85 && B < 0.5) {
			ray.setFromCamera(ndc, camera);
			const hit = ray.intersectObjects(parts.map((p) => p.mesh), false).find((x) => x.object.visible);
			h = hit ? (hit.object.userData.i as number) : -1;
		}
		if (h !== hovered) {
			hovered = h;
			stage.setHover(h);
			document.documentElement.style.cursor = h >= 0 ? 'pointer' : '';
		}
		renderer.render(scene, camera);
		requestAnimationFrame(frame);
	})(0);
}
