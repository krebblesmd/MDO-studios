// Three.js version of the ScrollWorld (art direction after jaspreetsingh.xyz): a quiet,
// cinematic silhouette scene. Minh — tall, lean, dark suit, short hair — stands poised on a
// grassy crest, seen from behind, overlooking a valley of city lights and the Austin
// skyline in haze (UT Tower, Capitol, Frost Bank Tower, Austonian, Independence Tower).
// Scroll (WorldState from world.ts): sunset → camera tilts up into the stars → back down
// to the same view at night. Everything is built from primitives; no models to download.
import {
	WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, Points, BufferGeometry,
	Float32BufferAttribute, PlaneGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry,
	CapsuleGeometry, MeshBasicMaterial, MeshStandardMaterial, PointsMaterial, ShaderMaterial, BackSide,
	AdditiveBlending, CanvasTexture, SRGBColorSpace, HemisphereLight, DirectionalLight, InstancedMesh,
	Object3D, Vector3,
} from 'three';
import type { WorldState, RGB } from './world';

const col = (c: RGB) => new Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace);
const tok = (name: string) => new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

function dotTexture() {
	const c = document.createElement('canvas'); c.width = c.height = 64;
	const g = c.getContext('2d')!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
	g.fillStyle = r; g.fillRect(0, 0, 64, 64);
	return new CanvasTexture(c);
}
function cloudTexture(seed: number) {
	const c = document.createElement('canvas'); c.width = 512; c.height = 128;
	const g = c.getContext('2d')!;
	let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < 40; i++) {
		const x = 40 + rnd() * 432, y = 50 + rnd() * 40, rx = 40 + rnd() * 90, ry = 8 + rnd() * 18;
		const r = g.createRadialGradient(x, y, 0, x, y, rx);
		r.addColorStop(0, `rgba(255,255,255,${0.12 + rnd() * 0.15})`); r.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = r; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y);
		g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
	}
	return new CanvasTexture(c);
}

// Ground height: a crest running across the scene at z ≈ -20, falling into the valley beyond.
function ground(x: number, z: number) {
	const d = z - (-27 + 3 * Math.sin(x * 0.03));
	return (d < 0 ? -0.05 * d * d : -0.015 * d * d) + 1.2 * Math.sin(x * 0.021) + 0.4 * Math.sin(x * 0.11 + z * 0.2);
}

/** Minh, ~1.91 m (6'3"), lean, dark suit, short hair — built facing away from the camera. */
function figure() {
	const suit = new MeshStandardMaterial({ color: 0x23262f, roughness: 0.72 });
	const dark = new MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.6 });
	const skin = new MeshStandardMaterial({ color: 0xb08a6c, roughness: 0.8 });
	const shirt = new MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.9 });
	const g = new Group();
	const add = (geo: BufferGeometry, mat: MeshStandardMaterial, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rz = 0, rx = 0) => {
		const m = new Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); g.add(m); return m;
	};
	for (const s of [-1, 1]) {
		add(new BoxGeometry(0.11, 0.08, 0.28), dark, s * 0.1, 0.04, -0.04);                        // shoes
		add(new CylinderGeometry(0.074, 0.06, 0.9, 12), suit, s * 0.1, 0.53, 0);                  // trousers
		add(new CapsuleGeometry(0.055, 0.5, 4, 10), suit, s * 0.272, 1.2, 0.01, 1, 1, 1, s * 0.06, 0.08); // arms, hands in pockets
		add(new SphereGeometry(0.022, 8, 8), skin, s * 0.098, 1.75, 0, 0.6, 1.2, 1);               // ears
	}
	const torso = add(new CylinderGeometry(0.23, 0.2, 0.68, 24), suit, 0, 1.21, 0, 1, 1, 0.55);    // jacket
	add(new BoxGeometry(0.006, 0.24, 0.01), dark, 0, 0.99, 0.112);                                // centre vent
	add(new CapsuleGeometry(0.075, 0.3, 4, 12), suit, 0, 1.53, 0, 1, 1, 0.8, Math.PI / 2);         // shoulders
	add(new CylinderGeometry(0.063, 0.066, 0.045, 16), shirt, 0, 1.585, 0);                        // collar
	add(new CylinderGeometry(0.05, 0.055, 0.1, 12), skin, 0, 1.63, 0);                             // neck
	add(new SphereGeometry(0.1, 20, 16), skin, 0, 1.76, 0, 0.95, 1.12, 1);                          // head
	add(new SphereGeometry(0.106, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), dark, 0, 1.768, -0.004, 0.95, 1.12, 1); // short hair
	g.scale.setScalar(1.02);
	return { g, torso };
}

export function scene3d(host: HTMLElement, s: WorldState) {
	const narrow = innerWidth < 760;
	const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.25 : 1.5));
	renderer.outputColorSpace = SRGBColorSpace;
	host.append(renderer.domElement);

	const scene = new Scene();
	scene.fog = new Fog(0x000000, 60, 950);
	const camera = new PerspectiveCamera(38, 1, 0.1, 2000);
	camera.rotation.order = 'YXZ';
	const dot = dotTexture();

	// Sky dome: gradient + sun glow, coloured live from the scroll state.
	const sunDir = new Vector3(0.45, 0.04, -1).normalize();
	const sky = new Mesh(new SphereGeometry(1000, 32, 16), new ShaderMaterial({
		side: BackSide, depthWrite: false, fog: false,
		uniforms: { top: { value: new Color() }, mid: { value: new Color() }, hor: { value: new Color() }, sunDir: { value: sunDir }, sunAmt: { value: 1 } },
		vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
		fragmentShader: `uniform vec3 top, mid, hor, sunDir; uniform float sunAmt; varying vec3 vDir;
			void main(){ vec3 d = normalize(vDir); float h = d.y;
				vec3 c = mix(mid, top, smoothstep(0.0, 0.6, h));
				c = mix(hor, c, smoothstep(-0.03, 0.22, h));
				float s = max(dot(d, normalize(sunDir)), 0.0);
				c += vec3(1.0, 0.86, 0.66) * (pow(s, 10.0) * 0.28 + pow(s, 900.0) * 1.6) * sunAmt;
				gl_FragColor = vec4(c, 1.0); }`,
	}));
	scene.add(sky);

	// Stars (fade in as the light goes).
	const starGeo = new BufferGeometry(); const sp: number[] = [];
	for (let i = 0; i < 900; i++) { const t = Math.random() * Math.PI * 2, y = 0.08 + Math.random() * 0.92, r = Math.sqrt(1 - y * y); sp.push(Math.cos(t) * r * 900, y * 900, Math.sin(t) * r * 900); }
	starGeo.setAttribute('position', new Float32BufferAttribute(sp, 3));
	const starMat = new PointsMaterial({ color: 0xf3ead8, size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false });
	scene.add(new Points(starGeo, starMat));

	// Soft cloud bands, warm at sunset, cool at night.
	const clouds = [0, 1, 2, 3].map((i) => {
		const m = new Mesh(new PlaneGeometry(520, 130), new MeshBasicMaterial({ map: cloudTexture(11 + i * 7), transparent: true, depthWrite: false, fog: false }));
		m.position.set(-300 + i * 220, 60 + (i % 2) * 70 + i * 12, -760);
		scene.add(m); return m;
	});
	const cloudWarm = new Color(0xf0c2a2), cloudCool = new Color(0x39425f);

	// Far hills, layered in haze.
	const farMat = new MeshBasicMaterial({ color: tok('--scene-far') });
	for (const [z, amp, base] of [[-620, 16, -4], [-480, 10, -9]] as const) {
		const geo = new PlaneGeometry(2400, 120, 120, 1); const pos = geo.attributes.position;
		for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) pos.setY(i, 60 + amp * Math.sin(pos.getX(i) * 0.006 + z) + amp * 0.5 * Math.sin(pos.getX(i) * 0.017));
		const m = new Mesh(geo, farMat); m.position.set(0, base - 60, z); scene.add(m);
	}

	// Austin skyline (scaled ~0.45), across the valley.
	const city = new Group(); scene.add(city);
	const bMat = new MeshBasicMaterial({ color: tok('--scene-far') });
	const S = 0.18, W = S * 1.8, baseY = -12; // heights / widths
	const windows: number[] = [];
	const box = (x: number, z: number, w: number, h: number, d: number, y0 = 0, lit = true) => {
		const m = new Mesh(new BoxGeometry(w * W, h * S, d * W), bMat); m.position.set(x, baseY + (y0 + h / 2) * S, z); city.add(m);
		if (lit) for (let i = 0; i < Math.round(w * h / 140); i++) windows.push(x + (Math.random() - 0.5) * w * W * 0.85, baseY + (y0 + 4 + Math.random() * (h - 8)) * S, z + d * W / 2 + 0.3);
		return m;
	};
	// UT Tower + Main Building
	box(-130, -300, 80, 22, 30); box(-130, -300, 18, 94, 18, 0, false); box(-130, -300, 22, 10, 22, 94, false);
	box(-130, -300, 14, 8, 14, 104, false); box(-130, -300, 3, 10, 3, 112, false);
	// Texas Capitol
	box(-60, -280, 90, 22, 34, 0, false); { const d = new Mesh(new CylinderGeometry(9 * W, 9 * W, 14 * S, 20), bMat); d.position.set(-60, baseY + 29 * S, -280); city.add(d); }
	{ const d = new Mesh(new SphereGeometry(10 * W, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), bMat); d.scale.y = 1.5 * S / W; d.position.set(-60, baseY + 36 * S, -280); city.add(d); }
	box(-60, -280, 3, 14, 3, 50, false);
	// Downtown
	box(10, -330, 22, 120, 22); box(32, -340, 20, 90, 20);
	box(52, -335, 22, 171, 22);                                                        // 360 Condos
	box(78, -345, 26, 157, 26);                                                        // Frost Bank Tower
	{ const c = new Mesh(new ConeGeometry(15 * W, 40 * S, 4), bMat); c.rotation.y = Math.PI / 4; c.position.set(78, baseY + 177 * S, -345); city.add(c); }
	box(78, -345, 1.6, 30, 1.6, 190, false);
	box(102, -330, 22, 208, 22);                                                       // Austonian
	{ const c = new Mesh(new CylinderGeometry(11 * W, 11 * W, 22 * W, 20, 1, false, 0, Math.PI), bMat); c.rotation.z = Math.PI / 2; c.rotation.y = Math.PI / 2; c.position.set(102, baseY + 208 * S, -330); city.add(c); }
	for (const [dx, y0, h] of [[0, 0, 50], [-5, 50, 45], [6, 95, 45], [-3, 140, 40], [3, 180, 30]]) box(128 + dx, -338, 26, h, 24, y0); // Independence ("Jenga")
	box(150, -320, 20, 110, 20); box(170, -335, 24, 80, 24); box(192, -325, 18, 60, 18); box(-10, -320, 20, 70, 20); box(-30, -330, 26, 50, 26);
	const winGeo = new BufferGeometry(); winGeo.setAttribute('position', new Float32BufferAttribute(windows, 3));
	const winMat = new PointsMaterial({ color: tok('--champagne'), size: 0.9, map: dot, transparent: true, depthWrite: false, blending: AdditiveBlending });
	city.add(new Points(winGeo, winMat));

	// Valley of city lights.
	const lp: number[] = [];
	const n = narrow ? 1400 : 2600;
	for (let i = 0; i < n; i++) {
		const near = Math.random() < 0.55;
		const x = near ? (Math.random() - 0.5) * 460 : 20 + (Math.random() - 0.5) * 260;
		const z = near ? -90 - Math.random() * 220 : -260 - Math.random() * 90;
		lp.push(x, -12.5 + Math.random() * 1.2, z);
	}
	const lightGeo = new BufferGeometry(); lightGeo.setAttribute('position', new Float32BufferAttribute(lp, 3));
	const lightMat = new PointsMaterial({ color: 0xf2d6a8, size: 1.6, map: dot, transparent: true, depthWrite: false, blending: AdditiveBlending });
	scene.add(new Points(lightGeo, lightMat));
	const valley = new Mesh(new PlaneGeometry(1600, 700), new MeshBasicMaterial({ color: 0x07080d }));
	valley.rotation.x = -Math.PI / 2; valley.position.set(0, -12.8, -350); scene.add(valley);

	// Foreground crest with a fringe of grass.
	const hillGeo = new PlaneGeometry(420, 70, 210, 35); hillGeo.rotateX(-Math.PI / 2); hillGeo.translate(0, 0, -22);
	const hp = hillGeo.attributes.position;
	for (let i = 0; i < hp.count; i++) hp.setY(i, ground(hp.getX(i), hp.getZ(i)));
	hillGeo.computeVertexNormals();
	const hillMat = new MeshStandardMaterial({ color: tok('--scene-near'), roughness: 1 });
	scene.add(new Mesh(hillGeo, hillMat));
	const grass = new InstancedMesh(new ConeGeometry(0.025, 0.32, 3), hillMat, narrow ? 900 : 1800);
	const o = new Object3D();
	for (let i = 0; i < grass.count; i++) {
		const x = (Math.random() - 0.5) * 160, z = -27 + 3 * Math.sin(x * 0.03) + (Math.random() - 0.3) * 4;
		o.position.set(x, ground(x, z) + 0.12, z); o.rotation.set((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5);
		o.scale.setScalar(0.6 + Math.random() * 0.9); o.updateMatrix(); grass.setMatrixAt(i, o.matrix);
	}
	scene.add(grass);

	// Minh.
	const me = figure();
	const fx = narrow ? -1.2 : -4.5, fz = -27 + 3 * Math.sin(fx * 0.03) + 0.4;
	me.g.position.set(fx, ground(fx, fz) - 0.02, fz);
	me.g.rotation.y = 0.08; // a quarter-glance toward the skyline
	scene.add(me.g);
	// soft aura behind him so the silhouette always reads
	const aura = new Mesh(new PlaneGeometry(5, 5), new MeshBasicMaterial({ map: dot, color: tok("--champagne"), transparent: true, opacity: 0.28, depthWrite: false, blending: AdditiveBlending, fog: false }));
	aura.position.set(fx, me.g.position.y + 1.3, fz - 0.8); scene.add(aura);

	// Light: sky fill + sun behind the scene (rim on the silhouette) + soft cool fill from camera side.
	const hemi = new HemisphereLight(0xffffff, 0x0a0a10, 0.7); scene.add(hemi);
	const sun = new DirectionalLight(0xffd9b0, 2.2); sun.position.copy(sunDir).multiplyScalar(100); scene.add(sun);
	const fill = new DirectionalLight(0x9fb0d8, 0.45); fill.position.set(-3, 6, 10); scene.add(fill);

	function size() {
		renderer.setSize(innerWidth, innerHeight, false);
		camera.aspect = innerWidth / innerHeight;
		camera.fov = camera.aspect < 0.8 ? 52 : 38;
		camera.updateProjectionMatrix();
	}
	size(); addEventListener('resize', size);

	const u = (sky.material as ShaderMaterial).uniforms;
	(function frame(t: number) {
		const [top, mid, hor] = s.sky.map(col);
		u.top.value.copy(top); u.mid.value.copy(mid); u.hor.value.copy(hor);
		sunDir.set(0.45, 0.04 - (1 - s.sun) * 0.14, -1).normalize();
		u.sunAmt.value = s.sun;
		(scene.fog as Fog).color.copy(hor);
		hemi.color.copy(mid).lerp(new Color(0xffffff), 0.3); hemi.intensity = 0.35 + 0.45 * s.sun;
		sun.intensity = 2.2 * s.sun; sun.position.copy(sunDir).multiplyScalar(100);
		starMat.opacity = 0.12 + 0.88 * (1 - s.sun);
		lightMat.opacity = 0.6 + 0.4 * s.lights + (s.reduce ? 0 : Math.sin(t / 900) * 0.04);
		winMat.opacity = 0.15 + 0.85 * s.lights;
		clouds.forEach((c, i) => {
			const m = c.material as MeshBasicMaterial;
			m.color.copy(cloudCool).lerp(cloudWarm, s.sun); m.opacity = 0.18 + 0.27 * s.sun;
			if (!s.reduce) c.position.x += 0.012 * (1 + i * 0.3);
			if (c.position.x > 700) c.position.x = -700;
		});
		// breathing, poised
		if (!s.reduce) { me.torso.scale.x = 1 + Math.sin(t / 1600) * 0.008; me.g.rotation.y = 0.08 + Math.sin(t / 5200) * 0.03; }

		// Camera: tilt up into the sky and back down; gentle cursor parallax.
		const tilt = s.reduce ? 0 : s.tilt;
		camera.position.set(s.mx * 0.5, 4 - s.my * 0.15 + tilt * 1.5, 0);
		camera.rotation.set(0.03 + tilt * 1.05 - s.my * 0.015, -s.mx * 0.035, 0);
		renderer.render(scene, camera);
		requestAnimationFrame(frame);
	})(0);
}
