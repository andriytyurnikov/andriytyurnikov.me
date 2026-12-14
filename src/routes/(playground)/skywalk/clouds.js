// The scene: mrdoob's WebGL clouds (https://mrdoob.com/lab/javascript/webgl/clouds/), flown at four
// depths. Plain WebGL, no three.js: one sky triangle, then 16 000 camera-facing sprites in two strips.

export const LEVELS = ['Cloud', 'Mist', 'Haze', 'Fog'];

// One key per level. y: camera height (deck tops near -8, body to -215). far: fog distance.
// fog: fog and horizon colour. top: sky colour at the top edge. pace: drift multiplier, doubling per level.
const KEYS = [
	{ y: -15, far: 4000, fog: [69, 132, 180], top: [30, 72, 119], pace: 1 },
	{ y: -45, far: 1600, fog: [112, 156, 196], top: [70, 112, 160], pace: 2 },
	{ y: -110, far: 700, fog: [160, 186, 212], top: [150, 176, 204], pace: 4 },
	{ y: -150, far: 320, fog: [200, 214, 228], top: [214, 224, 234], pace: 8 }
];

const LOOP = 8000;
const FAR = 4000;
const CAP = -8;
const CELL = 1500;
const NEAR_FAR = [600, 2000];
const SWELL = 3;
const DIP = 300;
const COUNT = 8000;

/**
 * The scene at a fractional depth: heights and colours blend linearly between keys,
 * fog distance and pace blend geometrically, so each level feels an equal step.
 * @param {number} zv depth, 0-3
 */
export const look = (zv) => {
	const i = Math.max(0, Math.min(KEYS.length - 2, Math.floor(zv)));
	const t = Math.max(0, Math.min(1, zv - i));
	const a = KEYS[i];
	const b = KEYS[i + 1];
	/** @param {number} p @param {number} q */
	const l = (p, q) => p + (q - p) * t;
	/** @param {number[]} p @param {number[]} q */
	const l3 = (p, q) => [l(p[0], q[0]) / 255, l(p[1], q[1]) / 255, l(p[2], q[2]) / 255];
	/** @param {number} p @param {number} q */
	const lg = (p, q) => Math.exp(l(Math.log(p), Math.log(q)));
	return {
		y: l(a.y, b.y),
		far: lg(a.far, b.far),
		fog: l3(a.fog, b.fog),
		top: l3(a.top, b.top),
		pace: lg(a.pace, b.pace)
	};
};

const VS_SKY = 'attribute vec2 aPos;\nvoid main() { gl_Position = vec4(aPos, 0.0, 1.0); }\n';
const FS_SKY = `precision mediump float;
uniform vec2 uRes;
uniform vec3 uTop;
uniform vec3 uHor;
void main() {
  float v = gl_FragCoord.y / uRes.y;
  gl_FragColor = vec4(mix(uHor, uTop, clamp((v - 0.5) * 2.0, 0.0, 1.0)), 1.0);
}`;
// Near the camera this is mrdoob's layout; far away, puffs on high ground grow
// and those in low ground sink. Every top stays below uMacro.z.
const VS = `attribute vec3 aCenter;
attribute vec4 aCorner;
attribute vec2 aInfo;
uniform mat4 uProj;
uniform vec3 uCam;
uniform float uOffset;
uniform vec2 uFar;
uniform vec3 uMacro;
varying vec2 vUv;
void main() {
  vec3 c = aCenter + vec3(0.0, 0.0, uOffset);
  float w = smoothstep(uFar.x, uFar.y, uCam.z - c.z);
  float m = aInfo.y;
  float s0 = aCorner.w;
  float s = s0 * (1.0 + m * uMacro.x * w);
  float top = min(c.y + 30.0 * s0, uMacro.z);
  c.y = mix(top - 30.0 * s0, top - 30.0 * s - (1.0 - m) * uMacro.y, w);
  float cr = cos(aCorner.z), sr = sin(aCorner.z);
  vec2 off = vec2(cr * aCorner.x - sr * aCorner.y, sr * aCorner.x + cr * aCorner.y) * 32.0 * s;
  vUv = (aCorner.xy * 0.5 + 0.5 + vec2(mod(aInfo.x, 2.0), floor(aInfo.x / 2.0))) * 0.5;
  gl_Position = uProj * vec4(c + vec3(off, 0.0) - uCam, 1.0);
}`;
// mrdoob's fragment shader; the fog colour is the sky colour in that direction.
const FS = `precision highp float;
uniform sampler2D uMap;
uniform vec2 uRes;
uniform vec3 uTop;
uniform vec3 uHor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
void main() {
  float depth = gl_FragCoord.z / gl_FragCoord.w;
  float fogFactor = smoothstep(uFogNear, uFogFar, depth);
  vec3 fogColor = mix(uHor, uTop, clamp((gl_FragCoord.y / uRes.y - 0.5) * 2.0, 0.0, 1.0));
  gl_FragColor = texture2D(uMap, vUv);
  gl_FragColor.w *= pow(gl_FragCoord.z, 20.0);
  gl_FragColor = mix(gl_FragColor, vec4(fogColor, gl_FragColor.w), fogFactor);
}`;

/**
 * Large-scale value noise, periodic along z so the loop stays seamless.
 * @param {number} x
 * @param {number} zz
 */
const field = (x, zz) => {
	const per = Math.round(LOOP / CELL);
	/** @param {number} i @param {number} j */
	const h = (i, j) => {
		const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
		return v - Math.floor(v);
	};
	/** @param {number} px @param {number} pz @param {number} p */
	const vn = (px, pz, p) => {
		const xi = Math.floor(px);
		const zi = Math.floor(pz);
		const fx = px - xi;
		const fz = pz - zi;
		const sx = fx * fx * (3 - 2 * fx);
		const sz = fz * fz * (3 - 2 * fz);
		/** @param {number} j */
		const wz = (j) => ((j % p) + p) % p;
		const a = h(xi, wz(zi));
		const b = h(xi + 1, wz(zi));
		const c = h(xi, wz(zi + 1));
		const d = h(xi + 1, wz(zi + 1));
		return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
	};
	const v =
		0.65 * vn(x / CELL, zz / CELL, per) +
		0.35 * vn((x / CELL) * 2 + 17.3, (zz / CELL) * 2, per * 2);
	const t = Math.min(1, Math.max(0, (v - 0.4) / 0.2));
	return t * t * (3 - 2 * t);
};

/**
 * mrdoob's layout: x in ±500, y = -rand*rand*200 - 15, one plane per z step, random roll,
 * scale rand*rand*1.5 + 0.5 on a 64-unit plane. A wider band (±1500) is only seen far away.
 * Nine floats per vertex: centre (3), corner x, y, roll, scale (4), atlas cell, macro field (2).
 */
function layout() {
	let seed = 12345;
	const rnd = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	const P = [];
	const step = LOOP / COUNT;
	for (let i = 0; i < COUNT; i++) {
		P.push([
			rnd() * 1000 - 500,
			-rnd() * rnd() * 200 - 15,
			i * step,
			rnd() * Math.PI,
			rnd() * rnd() * 1.5 + 0.5,
			Math.floor(rnd() * 4)
		]);
	}
	for (let i = 0; i < COUNT; i++) {
		const side = rnd() < 0.5 ? -1 : 1;
		P.push([
			side * (500 + rnd() * 1000),
			-rnd() * rnd() * 200 - 15,
			rnd() * LOOP,
			rnd() * Math.PI,
			(rnd() * rnd() * 1.5 + 0.5) * 1.3,
			Math.floor(rnd() * 4)
		]);
	}
	P.sort((a, b) => a[2] - b[2]);
	const cs = [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, -1],
		[1, 1],
		[-1, 1]
	];
	const data = new Float32Array(P.length * 6 * 9);
	for (let i = 0; i < P.length; i++) {
		const p = P[i];
		const m = field(p[0], p[2]);
		for (let k = 0; k < 6; k++) {
			data.set([p[0], p[1], p[2], cs[k][0], cs[k][1], p[3], p[4], p[5], m], (i * 6 + k) * 9);
		}
	}
	return { data, planes: P.length };
}

/**
 * Starts the scene on a canvas. Returns null, after calling fail, when WebGL is off or the
 * shaders do not build.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {string} spriteUrl 2x2 atlas of four soft puffs, 256 px each
 * @param {(message: string) => void} fail
 */
export function createClouds(canvas, spriteUrl, fail) {
	/** @type {WebGLRenderingContext | null} */
	let gl;
	try {
		gl = canvas.getContext('webgl', {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false,
			depth: false,
			stencil: false
		});
	} catch {
		gl = null;
	}
	if (!gl) {
		fail('This browser has WebGL turned off, so the clouds cannot be drawn.');
		return null;
	}
	const g = gl;

	/**
	 * @param {string} vsSrc
	 * @param {string} fsSrc
	 * @param {string[]} attribs
	 */
	const program = (vsSrc, fsSrc, attribs) => {
		/** @param {number} type @param {string} src */
		const shader = (type, src) => {
			const s = /** @type {WebGLShader} */ (g.createShader(type));
			g.shaderSource(s, src);
			g.compileShader(s);
			if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
				throw new Error(g.getShaderInfoLog(s) || 'Shader did not compile.');
			}
			return s;
		};
		const pr = /** @type {WebGLProgram} */ (g.createProgram());
		g.attachShader(pr, shader(g.VERTEX_SHADER, vsSrc));
		g.attachShader(pr, shader(g.FRAGMENT_SHADER, fsSrc));
		attribs.forEach((n, i) => g.bindAttribLocation(pr, i, n));
		g.linkProgram(pr);
		if (!g.getProgramParameter(pr, g.LINK_STATUS)) {
			throw new Error(g.getProgramInfoLog(pr) || 'Shader did not link.');
		}
		return pr;
	};
	/** @type {WebGLProgram} */
	let skyPr;
	/** @type {WebGLProgram} */
	let sprPr;
	try {
		skyPr = program(VS_SKY, FS_SKY, ['aPos']);
		sprPr = program(VS, FS, ['aCenter', 'aCorner', 'aInfo']);
	} catch (e) {
		fail('The cloud shaders failed on this device: ' + /** @type {Error} */ (e).message);
		return null;
	}
	/** @param {WebGLProgram} pr @param {string[]} names */
	const uniforms = (pr, names) =>
		Object.fromEntries(names.map((n) => [n, g.getUniformLocation(pr, n)]));
	const us = uniforms(skyPr, ['uRes', 'uTop', 'uHor']);
	const u = uniforms(sprPr, [
		'uProj',
		'uCam',
		'uOffset',
		'uFar',
		'uMacro',
		'uMap',
		'uRes',
		'uTop',
		'uHor',
		'uFogNear',
		'uFogFar'
	]);

	const skyBuf = g.createBuffer();
	g.bindBuffer(g.ARRAY_BUFFER, skyBuf);
	g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);

	const sprBuf = g.createBuffer();
	const { data, planes } = layout();
	g.bindBuffer(g.ARRAY_BUFFER, sprBuf);
	g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);

	/** @type {WebGLTexture | null} */
	let tex = null;
	const img = new Image();
	img.onload = () => {
		tex = g.createTexture();
		g.activeTexture(g.TEXTURE0);
		g.bindTexture(g.TEXTURE_2D, tex);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
		g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
		g.generateMipmap(g.TEXTURE_2D);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
	};
	img.onerror = () => fail('The cloud texture failed to load. Reload the page to try again.');
	img.src = spriteUrl;

	let aspect = 0;

	/**
	 * Draws one frame.
	 * @param {number} z depth, 0-3
	 * @param {number} dist distance flown
	 * @param {number[]} cam camera offset [x, y], steered toward the picked spot
	 */
	const paint = (z, dist, cam) => {
		const w = Math.max(2, Math.round(canvas.clientWidth));
		const h = Math.max(2, Math.round(canvas.clientHeight));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		const lk = look(z);
		const cz = LOOP - (((dist % LOOP) + LOOP) % LOOP);
		g.viewport(0, 0, w, h);

		// Sky: the horizon colour is always the fog colour, as in the original.
		g.disable(g.BLEND);
		g.useProgram(skyPr);
		g.bindBuffer(g.ARRAY_BUFFER, skyBuf);
		g.enableVertexAttribArray(0);
		g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
		g.disableVertexAttribArray(1);
		g.disableVertexAttribArray(2);
		g.uniform2f(us.uRes, w, h);
		g.uniform3f(us.uTop, lk.top[0], lk.top[1], lk.top[2]);
		g.uniform3f(us.uHor, lk.fog[0], lk.fog[1], lk.fog[2]);
		g.drawArrays(g.TRIANGLES, 0, 3);
		if (!tex) return;

		g.enable(g.BLEND);
		g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA);
		g.useProgram(sprPr);
		g.bindBuffer(g.ARRAY_BUFFER, sprBuf);
		g.enableVertexAttribArray(0);
		g.vertexAttribPointer(0, 3, g.FLOAT, false, 36, 0);
		g.enableVertexAttribArray(1);
		g.vertexAttribPointer(1, 4, g.FLOAT, false, 36, 12);
		g.enableVertexAttribArray(2);
		g.vertexAttribPointer(2, 2, g.FLOAT, false, 36, 28);
		g.activeTexture(g.TEXTURE0);
		g.bindTexture(g.TEXTURE_2D, tex);
		g.uniform1i(u.uMap, 0);
		if (aspect !== w / h) {
			aspect = w / h;
			// Perspective: fov 30, near 1, far 4000.
			const f = 1 / Math.tan((15 * Math.PI) / 180);
			const nr = 1;
			const fr = FAR;
			g.uniformMatrix4fv(
				u.uProj,
				false,
				new Float32Array([
					f / aspect,
					0,
					0,
					0,
					0,
					f,
					0,
					0,
					0,
					0,
					(fr + nr) / (nr - fr),
					-1,
					0,
					0,
					(2 * fr * nr) / (nr - fr),
					0
				])
			);
		}
		g.uniform2f(u.uRes, w, h);
		g.uniform3f(u.uTop, lk.top[0], lk.top[1], lk.top[2]);
		g.uniform3f(u.uHor, lk.fog[0], lk.fog[1], lk.fog[2]);
		g.uniform1f(u.uFogNear, -100);
		g.uniform1f(u.uFogFar, lk.far);
		g.uniform2f(u.uFar, NEAR_FAR[0], NEAR_FAR[1]);
		g.uniform3f(u.uMacro, SWELL, DIP, CAP);
		g.uniform3f(u.uCam, cam[0], lk.y + cam[1], cz);
		// Second strip sits one loop behind; draw it first so order stays far to near.
		g.uniform1f(u.uOffset, -LOOP);
		g.drawArrays(g.TRIANGLES, 0, planes * 6);
		g.uniform1f(u.uOffset, 0);
		g.drawArrays(g.TRIANGLES, 0, planes * 6);
	};

	// Leaving the page: stop the texture load and hand the GPU memory back now, not at GC.
	const destroy = () => {
		img.onload = null;
		img.onerror = null;
		g.getExtension('WEBGL_lose_context')?.loseContext();
	};

	return { paint, destroy };
}
