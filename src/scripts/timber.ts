// Concept: Timber column — real 3D (Three.js). The hero's rust timber slabs stack
// into a floating column that rolls like a drum as you scroll; each slab carries a
// B&W photo fragment on its top face. Cursor tilts the column, slabs breathe, the
// hovered slab slides out. Loaded only when the section approaches the viewport.
import {
	WebGLRenderer, Scene, PerspectiveCamera, AmbientLight, DirectionalLight, Group, Mesh,
	BoxGeometry, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, Raycaster, Vector2,
} from 'three';
import { texture } from './collage';
import type { Stage } from './stage';

export function timber(host: HTMLElement, stage: Stage) {
	const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
	renderer.outputColorSpace = SRGBColorSpace;
	host.append(renderer.domElement);

	const scene = new Scene();
	const camera = new PerspectiveCamera(28, 1, 0.1, 100);
	scene.add(new AmbientLight(0x8d93ad, 0.75)); // cool night fill
	const moon = new DirectionalLight(0xf2dfb8, 2.1); // warm moonlight, upper right
	moon.position.set(5, 7, 6);
	scene.add(moon);
	const rim = new DirectionalLight(0x7183c0, 1.2);
	rim.position.set(-6, -3, -4);
	scene.add(rim);

	const tex = (c: HTMLCanvasElement) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
	const group = new Group();
	scene.add(group);
	const geo = new BoxGeometry(3.3, 0.38, 1.9);
	const slabs: { mesh: Mesh; i: number; slide: number; x0: number }[] = [];

	for (let i = 0; i < stage.n; i++) {
		const rust = new MeshStandardMaterial({ map: tex(texture('rust', 512, 96, i + 3)), roughness: 0.9, metalness: 0.05 });
		const photo = new MeshStandardMaterial({
			map: tex(texture(i % 3 === 1 ? 'sky' : i % 3 === 2 ? 'floor' : 'city', 512, 300, i + 1)),
			roughness: 0.75, metalness: 0,
		});
		const under = new MeshStandardMaterial({ color: 0x3a1d14, roughness: 1 });
		// Box face order: +x, -x, +y (top), -y, +z (front), -z
		const mesh = new Mesh(geo, [rust, rust, photo, under, rust, rust]);
		mesh.scale.x = [1, 0.86, 1.08, 0.92, 1.02, 0.84, 0.96][i % 7]; // stepped, uneven edges
		mesh.userData.i = i;
		group.add(mesh);
		slabs.push({ mesh, i, slide: 0, x0: (i % 2 ? -1 : 1) * 0.18 });
	}

	function size() {
		const w = host.clientWidth, h = host.clientHeight;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.position.set(0, 0, w / h < 0.9 ? 30 : 17);
		camera.updateProjectionMatrix();
	}
	size();
	new ResizeObserver(size).observe(host);

	// Hover: raycast the pointer against the slabs.
	const ray = new Raycaster();
	const ndc = new Vector2(9, 9);
	host.addEventListener('pointermove', (e) => {
		const r = host.getBoundingClientRect();
		ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
	});
	host.addEventListener('pointerleave', () => { ndc.set(9, 9); stage.setHover(-1); });
	host.addEventListener('click', () => { if (stage.state.hover >= 0) stage.goTo(stage.state.hover); });

	const R = 5.2, STEP = 0.3; // drum radius, angle between slabs
	stage.render = (s) => {
		const breathe = s.reduce ? 0 : 1;
		const e = s.reduce ? 1 : s.enter;
		// rise out of the background
		const lift = camera.aspect < 0.9 ? 1.8 : 0; // leave room for the caption on phones
		group.position.set(0, lift + (1 - e) * -2.5, (1 - e) * -14);
		group.rotation.set(0.12 + s.my * 0.16, -0.32 + s.mx * 0.42, 0);

		for (const sl of slabs) {
			const th = (sl.i - s.p) * STEP;
			const m = sl.mesh;
			const want = s.hover === sl.i ? 1 : 0;
			sl.slide += (want - sl.slide) * (s.reduce ? 1 : 0.09);
			m.visible = Math.abs(th) < 1.7;
			m.position.set(
				sl.x0 + sl.slide * 1.1,
				-Math.sin(th) * R + breathe * Math.sin(s.t / 1100 + sl.i * 0.9) * 0.07,
				(Math.cos(th) - 1) * R + sl.slide * 0.5,
			);
			m.rotation.set(0.38 + th * 0.85, sl.slide * -0.12, breathe * Math.sin(s.t / 1400 + sl.i) * 0.025);
		}

		if (ndc.x < 5) {
			ray.setFromCamera(ndc, camera);
			const hit = ray.intersectObjects(group.children, false)[0];
			const i = hit ? (hit.object.userData.i as number) : -1;
			stage.setHover(i);
			host.style.cursor = i >= 0 ? 'pointer' : '';
		}
		renderer.render(scene, camera);
	};
}
