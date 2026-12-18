// The scene: mrdoob's WebGL clouds (https://mrdoob.com/lab/javascript/webgl/clouds/), flown at four
// depths. Plain WebGL 2, no three.js: one sky triangle, then 16 000 camera-facing sprites in two
// strips, drawn far to near.
//
// It draws what mrdoob's drew, to within rounding (one level of 255, on a pixel or two in a
// thousand), for a fraction of the work. Each frame draws only the sprites that can show
// (spriteDepths), each sprite only where its puff can show (the trimmed outline in VS), and
// mrdoob's fog and fade, which read gl_FragCoord.z, once per sprite instead of once per pixel:
// every sprite faces the camera, so its depth is the same all over.

export const LEVELS = ['Cloud', 'Veil', 'Mist', 'Haze', 'Fog'];

// One key per level. y: camera height (deck tops near -8, body to -215). far: fog distance.
// fog: fog and horizon colour. top: sky colour at the top edge. pace: drift multiplier, doubling per
// level from Mist on. Veil is the sky halfway from Cloud to Mist, the one a zoom between them flew by.
const KEYS = [
	{ y: -15, far: 4000, fog: [69, 132, 180], top: [30, 72, 119], pace: 1 },
	{ y: -30, far: 2530, fog: [90.5, 144, 188], top: [50, 92, 139.5], pace: Math.SQRT2 },
	{ y: -45, far: 1600, fog: [112, 156, 196], top: [70, 112, 160], pace: 2 },
	{ y: -110, far: 700, fog: [160, 186, 212], top: [150, 176, 204], pace: 4 },
	{ y: -150, far: 320, fog: [200, 214, 228], top: [214, 224, 234], pace: 8 }
];

export const LOOP = 8000;
// A camera neither turned nor banked.
const LEVEL = [0, 0];
export const CAP = -8;
const CELL = 1500;
const NEAR_FAR = [600, 2000];
export const SWELL = 3;
export const DIP = 300;
const COUNT = 8000;
/** Degrees the camera sees from the top of the canvas to the bottom. */
export const FOV = 30;
// Perspective: FOV, clipped at NEAR and FAR.
const FOCAL = 1 / Math.tan((FOV * Math.PI) / 360);
const NEAR = 1;
const FAR = 4000;

/**
 * The scene at a fractional depth: heights and colours blend linearly between keys,
 * fog distance and pace blend geometrically, so each level feels an equal step.
 * @param {number} zv depth, 0-4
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

/**
 * The depths at which a sprite can change a pixel, for a fog distance. mrdoob's shader reads the
 * window depth zw of a sprite d ahead, zw = FAR (1 - NEAR / d) / (FAR - NEAR), twice:
 * - Fog: it blends to the sky's colour by smoothstep(-100, far, zw d). At 1 the sprite is the colour
 *   of the sky behind it, over sky or over sprites as fogged as it, and changes nothing.
 * - Fade: alpha is multiplied by zw^20. Below 1/510 no colour moves by half a level of 255.
 * @param {number} far fog distance
 */
export const spriteDepths = (far) => ({
	near: NEAR / (1 - (Math.pow(510, -1 / 20) * (FAR - NEAR)) / FAR) - 0.25,
	far: Math.min(FAR, (far * (FAR - NEAR)) / FAR + NEAR) + 1
});

/**
 * The first index whose value is at least v, in an ascending array.
 * @param {ArrayLike<number>} sorted
 * @param {number} v
 */
export const lowerBound = (sorted, v) => {
	let lo = 0;
	let hi = sorted.length;
	while (lo < hi) {
		const mid = (lo + hi) >>> 1;
		if (sorted[mid] < v) lo = mid + 1;
		else hi = mid;
	}
	return lo;
};

/**
 * How far from its cell's centre a puff of a 2x2 atlas reaches, as a share of the cell's
 * half-width: beyond it, every texel is clear.
 * @param {ArrayLike<number>} rgba
 * @param {number} width
 * @param {number} height
 */
export const reachOf = (rgba, width, height) => {
	const cw = width / 2;
	const ch = height / 2;
	let r2 = 0;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!rgba[(y * width + x) * 4 + 3]) continue;
			// The texel's corner farthest from the centre.
			const dx = Math.max(
				Math.abs((x % cw) / (cw / 2) - 1),
				Math.abs(((x % cw) + 1) / (cw / 2) - 1)
			);
			const dy = Math.max(
				Math.abs((y % ch) / (ch / 2) - 1),
				Math.abs(((y % ch) + 1) / (ch / 2) - 1)
			);
			r2 = Math.max(r2, dx * dx + dy * dy);
		}
	}
	return Math.sqrt(r2);
};

const VS_SKY = `#version 300 es
const vec2 SCREEN[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(SCREEN[gl_VertexID], 0.0, 1.0);
}`;
const FS_SKY = `#version 300 es
precision mediump float;
uniform vec2 uRes;
uniform vec3 uTop;
uniform vec3 uHor;
uniform float uRoll;
out vec4 color;
void main() {
  // Height above the middle, square to the horizon as the camera banks.
  vec2 p = gl_FragCoord.xy - 0.5 * uRes;
  float v = (cos(uRoll) * p.y - sin(uRoll) * p.x) / uRes.y + 0.5;
  color = vec4(mix(uHor, uTop, clamp((v - 0.5) * 2.0, 0.0, 1.0)), 1.0);
}`;
// Near the camera this is mrdoob's layout; far away, puffs on high ground grow and those in low
// ground sink. Every top stays below uMacro.z.
//
// The outline: mrdoob drew each sprite as a square, but its puff fills a circle of radius uCell.x
// (in half-widths), and the rest of the square blends nothing. So the square is cut to the octagon
// around that circle, widened by how far sampling blurs alpha outward: bilinear at mip level L reads
// texels up to 1.5 * 2^L away on each axis, 2.12 * 2^L across, and the widening is 3 * 2^L. L is the
// level the GPU samples at most: its estimate (up to half a level high), rounded up, plus one for
// trilinear. Big sprites lose almost half their square, small ones, sampled from blurrier levels,
// keep it whole. Texture coordinates are mrdoob's, so every pixel inside comes out the same.
const VS = `#version 300 es
in vec4 aSprite;
in vec3 aLook;
uniform mat4 uProj;
uniform vec3 uCam;
uniform vec2 uTurn;
uniform float uOffset;
uniform vec2 uFar;
uniform vec3 uMacro;
uniform vec2 uRes;
uniform vec2 uCell;
uniform float uFogNear;
uniform float uFogFar;
out vec2 vUv;
flat out float vFade;
flat out float vFog;
// The octagon's points (±a, ±b) and (±b, ±a) as a * xy + b * zw, in triangle-strip order
// zigzagging across. a = b = 1 is the square.
const vec4 OUTLINE[8] = vec4[8](vec4(1, 0, 0, -1), vec4(1, 0, 0, 1), vec4(0, -1, 1, 0),
  vec4(0, 1, 1, 0), vec4(0, -1, -1, 0), vec4(0, 1, -1, 0), vec4(-1, 0, 0, -1), vec4(-1, 0, 0, 1));
void main() {
  vec3 c = aSprite.xyz + vec3(0.0, 0.0, uOffset);
  float w = smoothstep(uFar.x, uFar.y, uCam.z - c.z);
  float m = aLook.z;
  float s0 = aLook.x;
  float s = s0 * (1.0 + m * uMacro.x * w);
  float top = min(c.y + 30.0 * s0, uMacro.z);
  c.y = mix(top - 30.0 * s0, top - 30.0 * s - (1.0 - m) * uMacro.y, w);

  float cellPx = 32.0 * s * uProj[1][1] * uRes.y / (uCam.z - c.z);
  float level = max(0.0, ceil(log2(2.0 * uCell.y / cellPx)) + 1.0);
  float r = uCell.x + 3.0 * exp2(level) / uCell.y;
  // The square cut by the circle's tangents: |x|, |y| <= min(r, 1) and |x| + |y| <= r * sqrt(2).
  float a = min(r, 1.0);
  float b = min(r * 1.4142136 - a, 1.0);
  vec4 o = OUTLINE[gl_VertexID];
  vec2 corner = o.xy * a + o.zw * b;

  float cr = cos(aSprite.w), sr = sin(aSprite.w);
  vec2 off = vec2(cr * corner.x - sr * corner.y, sr * corner.x + cr * corner.y) * 32.0 * s;
  vUv = (corner * 0.5 + 0.5 + vec2(mod(aLook.y, 2.0), floor(aLook.y / 2.0))) * 0.5;
  // The sprite's centre as the camera sees it, turned (yaw, toward +x) and banked (roll); the puff
  // itself stays square to the view.
  vec3 v = c - uCam;
  float cy = cos(uTurn.x), sy = sin(uTurn.x), cb = cos(uTurn.y), sb = sin(uTurn.y);
  v = vec3(cy * v.x + sy * v.z, v.y, cy * v.z - sy * v.x);
  v.xy = vec2(cb * v.x - sb * v.y, sb * v.x + cb * v.y);
  gl_Position = uProj * vec4(v + vec3(off, 0.0), 1.0);

  // mrdoob's fog and near fade, from what gl_FragCoord.z and .w will be all over this sprite.
  float zw = gl_Position.z / gl_Position.w * 0.5 + 0.5;
  vFog = smoothstep(uFogNear, uFogFar, zw * gl_Position.w);
  vFade = pow(zw, 20.0);
}`;
// mrdoob's fragment shader; the fog colour is the sky colour in that direction.
const FS = `#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform vec2 uRes;
uniform vec3 uTop;
uniform vec3 uHor;
uniform float uRoll;
in vec2 vUv;
flat in float vFade;
flat in float vFog;
out vec4 color;
void main() {
  vec2 p = gl_FragCoord.xy - 0.5 * uRes;
  float v = (cos(uRoll) * p.y - sin(uRoll) * p.x) / uRes.y + 0.5;
  vec3 fogColor = mix(uHor, uTop, clamp((v - 0.5) * 2.0, 0.0, 1.0));
  color = texture(uMap, vUv);
  color.w *= vFade;
  color = mix(color, vec4(fogColor, color.w), vFog);
}`;

/**
 * A lattice point's hash, 0-1.
 * @param {number} i
 * @param {number} j
 */
const hash = (i, j) => {
	const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
	return v - Math.floor(v);
};

/**
 * Value noise on a lattice that repeats every p cells along z.
 * @param {number} px
 * @param {number} pz
 * @param {number} p
 */
const noise = (px, pz, p) => {
	const xi = Math.floor(px);
	const zi = Math.floor(pz);
	const fx = px - xi;
	const fz = pz - zi;
	const sx = fx * fx * (3 - 2 * fx);
	const sz = fz * fz * (3 - 2 * fz);
	const z0 = ((zi % p) + p) % p;
	const z1 = (((zi + 1) % p) + p) % p;
	const a = hash(xi, z0);
	const b = hash(xi + 1, z0);
	const c = hash(xi, z1);
	const d = hash(xi + 1, z1);
	return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
};

const PERIOD = Math.round(LOOP / CELL);

/**
 * Large-scale value noise, periodic along z so the loop stays seamless.
 * @param {number} x
 * @param {number} z
 */
const field = (x, z) => {
	const v =
		0.65 * noise(x / CELL, z / CELL, PERIOD) +
		0.35 * noise((x / CELL) * 2 + 17.3, (z / CELL) * 2, PERIOD * 2);
	const t = Math.min(1, Math.max(0, (v - 0.4) / 0.2));
	return t * t * (3 - 2 * t);
};

// Seven floats per sprite: centre x, y, z and roll (aSprite), scale, atlas cell, macro field (aLook).
const STRIDE = 7 * 4;

/**
 * mrdoob's layout: x in ±500, y = -rand*rand*200 - 15, one plane per z step, random roll,
 * scale rand*rand*1.5 + 0.5 on a 64-unit plane. A wider band (±1500) is only seen far away.
 * Sorted far to near, with each sprite's z alongside, to find the ones in range.
 */
export function layout() {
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
	const data = new Float32Array(P.length * 7);
	const zs = new Float32Array(P.length);
	P.forEach(([x, y, z, roll, scale, cell], i) => {
		data.set([x, y, z, roll, scale, cell, field(x, z)], i * 7);
		zs[i] = z;
	});
	return { data, zs };
}

/**
 * The most pixels a frame draws, whatever the screen: one Full HD frame. A frame's cost grows with
 * its pixels (on an M2 at Cloud, about 7 ms at a 14-inch MacBook's 1.5 million CSS pixels, 19 ms at
 * a 6K display's default 5.1 million, 47 ms at 5120×2880).
 */
export const MAX_PIXELS = 1920 * 1080;

/**
 * The canvas's drawing size: at most one pixel per CSS pixel, at most a quarter of the screen's own
 * pixels (half its resolution each way, which a 2x screen gets at one per CSS pixel and a 1x screen
 * at half), and at most maxPixels; the same shape, scaled up by the browser to fill the canvas. Soft
 * puffs in fog, mostly under frosted glass, keep the upscale out of sight.
 * @param {number} cssWidth
 * @param {number} cssHeight
 * @param {number} [dpr] screen pixels per CSS pixel
 * @param {number} [maxPixels]
 */
export const drawingSize = (cssWidth, cssHeight, dpr = 2, maxPixels = MAX_PIXELS) => {
	const k = Math.min(1, dpr / 2, Math.sqrt(maxPixels / Math.max(1, cssWidth * cssHeight)));
	return {
		width: Math.max(2, Math.round(cssWidth * k)),
		height: Math.max(2, Math.round(cssHeight * k))
	};
};

/**
 * Starts the scene on a canvas, drawn at the size drawingSize gives it. Returns null, after calling
 * fail, when WebGL 2 is off or the shaders do not build.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {string} spriteUrl 2x2 atlas of four soft puffs
 * @param {(message: string) => void} fail
 * @param {object} [options]
 * @param {() => void} [options.invalidate] the scene needs drawing again: it has a new size, or its
 *   texture has arrived. For a caller that stops asking for frames while nothing moves.
 * @param {number} [options.maxPixels] the most pixels a frame draws (MAX_PIXELS)
 */
export function createClouds(canvas, spriteUrl, fail, { invalidate, maxPixels = MAX_PIXELS } = {}) {
	/** @type {WebGL2RenderingContext | null} */
	let gl;
	try {
		gl = canvas.getContext('webgl2', {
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
		skyPr = program(VS_SKY, FS_SKY, []);
		sprPr = program(VS, FS, ['aSprite', 'aLook']);
	} catch (e) {
		fail('The cloud shaders failed on this device: ' + /** @type {Error} */ (e).message);
		return null;
	}
	/** @param {WebGLProgram} pr @param {string[]} names */
	const uniforms = (pr, names) =>
		Object.fromEntries(names.map((n) => [n, g.getUniformLocation(pr, n)]));
	const us = uniforms(skyPr, ['uRes', 'uTop', 'uHor', 'uRoll']);
	const u = uniforms(sprPr, [
		'uProj',
		'uCam',
		'uTurn',
		'uRoll',
		'uOffset',
		'uFar',
		'uMacro',
		'uRes',
		'uCell',
		'uMap',
		'uTop',
		'uHor',
		'uFogNear',
		'uFogFar'
	]);

	// The sprites: one instance each, eight outline points from gl_VertexID.
	const { data, zs } = layout();
	const sprites = g.createVertexArray();
	const spriteBuf = g.createBuffer();
	g.bindVertexArray(sprites);
	g.bindBuffer(g.ARRAY_BUFFER, spriteBuf);
	g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
	g.enableVertexAttribArray(0);
	g.vertexAttribDivisor(0, 1);
	g.enableVertexAttribArray(1);
	g.vertexAttribDivisor(1, 1);
	g.bindVertexArray(null);

	// The projection and the constants of mrdoob's look.
	g.useProgram(sprPr);
	g.uniform1i(u.uMap, 0);
	g.uniform1f(u.uFogNear, -100);
	g.uniform2f(u.uFar, NEAR_FAR[0], NEAR_FAR[1]);
	g.uniform3f(u.uMacro, SWELL, DIP, CAP);
	g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA);

	/** @type {WebGLTexture | null} */
	let tex = null;
	const img = new Image();
	img.onload = () => {
		const scan = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
		if (!scan) return fail('The cloud texture could not be read. Reload the page to try again.');
		scan.canvas.width = img.naturalWidth;
		scan.canvas.height = img.naturalHeight;
		scan.drawImage(img, 0, 0);
		const pixels = scan.getImageData(0, 0, img.naturalWidth, img.naturalHeight).data;
		g.useProgram(sprPr);
		g.uniform2f(
			u.uCell,
			reachOf(pixels, img.naturalWidth, img.naturalHeight),
			img.naturalWidth / 4
		);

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
		invalidate?.();
	};
	img.onerror = () => fail('The cloud texture failed to load. Reload the page to try again.');
	img.src = spriteUrl;

	// The canvas follows its size, reported when it changes rather than read every frame, which could
	// force a layout. Nothing is drawn before the first report. The screen's own pixels come from the
	// device-pixel box, which is also reported when the window moves to another screen; where it is
	// not (Safari), from devicePixelRatio.
	let width = 0;
	let height = 0;
	const resize = new ResizeObserver(([entry]) => {
		// The ratio from devicePixelRatio, not the device-pixel box: on a real screen they agree, but
		// an emulated one (a test browser's 2x) reports the box at CSS size. The box is observed so a
		// change of ratio alone (a move to another screen, a zoom) still calls this.
		const { width: w, height: h } = entry.contentRect;
		({ width, height } = drawingSize(w, h, devicePixelRatio || 1, maxPixels));
		invalidate?.();
	});
	try {
		resize.observe(canvas, { box: 'device-pixel-content-box' });
	} catch {
		resize.observe(canvas);
	}

	// What the last frame drew, so a still scene is not drawn again.
	const last = new Float64Array(9).fill(NaN);
	let aspect = 0;

	/**
	 * Draws one frame.
	 * @param {number} z depth, 0-4
	 * @param {number} dist distance flown
	 * @param {number[]} cam camera offset [x, y], steered toward the picked spot
	 * @param {number[]} [turn] [yaw, roll] in radians: turned toward +x, banked the same way
	 */
	const paint = (z, dist, cam, turn = LEVEL) => {
		const w = width;
		const h = height;
		if (!w) return;
		const now = [w, h, z, dist, cam[0], cam[1], turn[0], turn[1], tex ? 1 : 0];
		if (now.every((v, i) => v === last[i])) return;
		last.set(now);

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
		g.uniform2f(us.uRes, w, h);
		g.uniform3f(us.uTop, lk.top[0], lk.top[1], lk.top[2]);
		g.uniform3f(us.uHor, lk.fog[0], lk.fog[1], lk.fog[2]);
		g.uniform1f(us.uRoll, turn[1]);
		g.drawArrays(g.TRIANGLES, 0, 3);
		if (!tex) return;

		g.enable(g.BLEND);
		g.useProgram(sprPr);
		g.bindVertexArray(sprites);
		g.bindBuffer(g.ARRAY_BUFFER, spriteBuf);
		if (aspect !== w / h) {
			aspect = w / h;
			// prettier-ignore
			g.uniformMatrix4fv(u.uProj, false, [
				FOCAL / aspect, 0, 0, 0,
				0, FOCAL, 0, 0,
				0, 0, (FAR + NEAR) / (NEAR - FAR), -1,
				0, 0, (2 * FAR * NEAR) / (NEAR - FAR), 0
			]);
		}
		g.uniform2f(u.uRes, w, h);
		g.uniform3f(u.uTop, lk.top[0], lk.top[1], lk.top[2]);
		g.uniform3f(u.uHor, lk.fog[0], lk.fog[1], lk.fog[2]);
		g.uniform1f(u.uFogFar, lk.far);
		g.uniform3f(u.uCam, cam[0], lk.y + cam[1], cz);
		g.uniform2f(u.uTurn, turn[0], turn[1]);
		g.uniform1f(u.uRoll, turn[1]);

		// The second strip sits one loop behind, so it goes first, keeping the order far to near.
		// Of each, only the run of sprites at depths that can show (sorted by z, so one range).
		const depths = spriteDepths(lk.far);
		for (const offset of [-LOOP, 0]) {
			const from = lowerBound(zs, cz - offset - depths.far);
			const to = lowerBound(zs, cz - offset - depths.near);
			if (to <= from) continue;
			g.uniform1f(u.uOffset, offset);
			g.vertexAttribPointer(0, 4, g.FLOAT, false, STRIDE, from * STRIDE);
			g.vertexAttribPointer(1, 3, g.FLOAT, false, STRIDE, from * STRIDE + 16);
			g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 8, to - from);
		}
		g.bindVertexArray(null);
	};

	// Leaving the page: stop the texture load and hand the GPU memory back now, not at GC.
	const destroy = () => {
		resize.disconnect();
		img.onload = null;
		img.onerror = null;
		g.getExtension('WEBGL_lose_context')?.loseContext();
	};

	return { paint, destroy };
}
