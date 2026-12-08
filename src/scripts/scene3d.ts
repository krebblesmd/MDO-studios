// Three.js ScrollWorld background: real photographs of Austin seen from a rooftop, layered
// in depth. Minh — tall, lean, dark suit, short hair — stands on the ledge in the foreground,
// seen from behind. Scroll (WorldState from world.ts): sunset → camera tilts up into the
// stars → back down to the same rooftop with the city lit at night.
// Photos (Unsplash License): sunset — Ryan Duffy (8mbWSDki9so); night — Lewis Guapo (VpA86aEQM4M).
import {
	WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, Points, BufferGeometry,
	Float32BufferAttribute, PlaneGeometry, BoxGeometry, CylinderGeometry, SphereGeometry,
	CapsuleGeometry, MeshBasicMaterial, MeshStandardMaterial, PointsMaterial, ShaderMaterial, BackSide,
	AdditiveBlending, CanvasTexture, SRGBColorSpace, NoColorSpace, HemisphereLight, DirectionalLight,
	TextureLoader, Vector3,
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

export function scene3d(host: HTMLElement, s: WorldState): Promise<void> {
	const narrow = innerWidth < 760;
	const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.25 : 1.5));
	renderer.outputColorSpace = SRGBColorSpace;
	host.append(renderer.domElement);

	const scene = new Scene();
	const camera = new PerspectiveCamera(38, 1, 0.1, 2000);
	camera.rotation.order = 'YXZ';
	const dot = dotTexture();

	// Sky dome: gradient + sun glow, coloured live from the scroll state (seen when looking up).
	const sunDir = new Vector3(0.45, 0.25, -1).normalize();
	const sky = new Mesh(new SphereGeometry(1000, 32, 16), new ShaderMaterial({
		side: BackSide, depthWrite: false,
		uniforms: { top: { value: new Color() }, mid: { value: new Color() }, hor: { value: new Color() }, sunDir: { value: sunDir }, sunAmt: { value: 1 } },
		vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
		fragmentShader: `uniform vec3 top, mid, hor, sunDir; uniform float sunAmt; varying vec3 vDir;
			void main(){ vec3 d = normalize(vDir); float h = d.y;
				vec3 c = mix(mid, top, smoothstep(0.1, 0.8, h));
				c = mix(hor, c, smoothstep(0.0, 0.35, h));
				float s = max(dot(d, normalize(sunDir)), 0.0);
				c += vec3(1.0, 0.86, 0.66) * pow(s, 8.0) * 0.22 * sunAmt;
				gl_FragColor = vec4(c, 1.0); }`,
	}));
	scene.add(sky);

	// Stars (fade in as the light goes).
	const starGeo = new BufferGeometry(); const sp: number[] = [];
	for (let i = 0; i < 900; i++) { const t = Math.random() * Math.PI * 2, y = 0.15 + Math.random() * 0.85, r = Math.sqrt(1 - y * y); sp.push(Math.cos(t) * r * 900, y * 900, Math.sin(t) * r * 900); }
	starGeo.setAttribute('position', new Float32BufferAttribute(sp, 3));
	const starMat = new PointsMaterial({ color: 0xf3ead8, size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false });
	scene.add(new Points(starGeo, starMat));

	// Soft cloud bands overhead, warm at sunset, cool at night.
	const clouds = [0, 1, 2, 3].map((i) => {
		const m = new Mesh(new PlaneGeometry(520, 130), new MeshBasicMaterial({ map: cloudTexture(11 + i * 7), transparent: true, depthWrite: false }));
		m.position.set(-300 + i * 220, 330 + (i % 2) * 90 + i * 20, -760); m.lookAt(0, 0, 0);
		scene.add(m); return m;
	});
	const cloudWarm = new Color(0xf0c2a2), cloudCool = new Color(0x39425f);

	// The city: real photographs of Austin (sunset → night), on one far plane that fills the
	// view at rest and fades into the sky dome at its top edge as the camera tilts up.
	const D = 420;
	const loader = new TextureLoader();
	const load = (url: string) => loader.loadAsync(url).then((t) => { t.colorSpace = NoColorSpace; return t; });
	const city = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
		transparent: true, depthWrite: false,
		uniforms: { a: { value: null }, b: { value: null }, aA: { value: 1.78 }, bA: { value: 1.5 }, pA: { value: 1 }, mixv: { value: 0 }, lift: { value: 0 } },
		vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
		fragmentShader: `uniform sampler2D a, b; uniform float aA, bA, pA, mixv, lift; varying vec2 vUv;
			vec2 cover(vec2 uv, float tA){ vec2 k = pA > tA ? vec2(1.0, tA / pA) : vec2(pA / tA, 1.0); return (uv - 0.5) * k + 0.5; }
			void main(){
				vec3 day = texture2D(a, cover(vUv, aA)).rgb, night = texture2D(b, cover(vUv, bA)).rgb;
				vec3 c = mix(day, night, mixv);
				float l = dot(c, vec3(0.299, 0.587, 0.114));
				c = mix(vec3(l), c, 0.82) * (0.78 + lift);          // quiet the colour to suit the site
				gl_FragColor = vec4(c, smoothstep(1.0, 0.74, vUv.y)); }`,
	}));
	city.position.set(0, 0, -D); scene.add(city);
	const cu = (city.material as ShaderMaterial).uniforms;

	// Rooftop ledge in the foreground, with a faint lit edge.
	const ledgeMat = new MeshStandardMaterial({ color: tok('--scene-near'), roughness: 0.9 });
	const ledge = new Mesh(new BoxGeometry(80, 10, 1.6), ledgeMat); ledge.position.set(0, -5, -14); scene.add(ledge);
	const lip = new Mesh(new BoxGeometry(80, 0.06, 1.7), new MeshBasicMaterial({ color: tok('--champagne'), transparent: true, opacity: 0.18 }));
	lip.position.set(0, 0.0, -14); scene.add(lip);

	// Minh, standing on the ledge, overlooking the city.
	const me = figure();
	const fx = narrow ? 1.3 : 1.9;
	me.g.position.set(fx, 0, -14); me.g.rotation.y = 0.08; scene.add(me.g);
	const aura = new Mesh(new PlaneGeometry(5, 5), new MeshBasicMaterial({ map: dot, color: tok('--champagne'), transparent: true, opacity: 0.22, depthWrite: false, blending: AdditiveBlending }));
	aura.position.set(fx, 1.3, -14.8); scene.add(aura);

	// Light: soft sky fill + warm rim from the city/sun + cool fill from camera side.
	const hemi = new HemisphereLight(0xffffff, 0x0a0a10, 0.6); scene.add(hemi);
	const rim = new DirectionalLight(0xffd9b0, 2); rim.position.set(30, 20, -100); scene.add(rim);
	const fill = new DirectionalLight(0x9fb0d8, 0.35); fill.position.set(-3, 6, 10); scene.add(fill);

	function size() {
		renderer.setSize(innerWidth, innerHeight, false);
		camera.aspect = innerWidth / innerHeight;
		camera.fov = camera.aspect < 0.8 ? 50 : 38;
		camera.updateProjectionMatrix();
		const h = 2 * D * Math.tan((camera.fov * Math.PI) / 360) * 1.1;
		city.scale.set(h * camera.aspect * 1.04, h, 1); cu.pA.value = camera.aspect * 1.04;
	}
	size(); addEventListener('resize', size);

	const u = (sky.material as ShaderMaterial).uniforms;
	const ss = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
	function frame(t: number) {
		const [top, mid, hor] = s.sky.map(col);
		u.top.value.copy(top); u.mid.value.copy(mid); u.hor.value.copy(hor);
		u.sunAmt.value = s.sun;
		// Swap to night while we're looking at the sky, so the city returns already lit.
		const night = s.reduce ? s.lights : ss((s.p - 0.4) / 0.24);
		cu.mixv.value = night; cu.lift.value = night * 0.12;
		hemi.intensity = 0.3 + 0.4 * s.sun; rim.intensity = 0.9 + 1.2 * s.sun;
		rim.color.set(0xffd9b0).lerp(new Color(0xb8c6ff), night);
		starMat.opacity = 0.12 + 0.88 * (1 - s.sun);
		aura.material.opacity = 0.16 + 0.12 * night;
		clouds.forEach((c) => {
			const m = c.material as MeshBasicMaterial;
			m.color.copy(cloudCool).lerp(cloudWarm, s.sun); m.opacity = 0.15 + 0.25 * s.sun;
		});
		if (!s.reduce) { me.torso.scale.x = 1 + Math.sin(t / 1600) * 0.008; me.g.rotation.y = 0.08 + Math.sin(t / 5200) * 0.03; }

		// Camera: tilt up into the sky and back down; gentle cursor parallax (ledge vs. city).
		const tilt = s.reduce ? 0 : s.tilt;
		camera.position.set(s.mx * 0.6, 3.45 - s.my * 0.2 + tilt * 1.5, 0);
		camera.rotation.set(-0.03 + tilt * 1.1 - s.my * 0.012, -s.mx * 0.02, 0);
		renderer.render(scene, camera);
		requestAnimationFrame(frame);
	}

	const { sunset, night } = host.dataset as { sunset: string; night: string };
	return Promise.all([load(sunset), load(night)]).then(([a, b]) => {
		cu.a.value = a; cu.b.value = b;
		cu.aA.value = a.image.width / a.image.height; cu.bA.value = b.image.width / b.image.height;
		frame(0);
	});
}
