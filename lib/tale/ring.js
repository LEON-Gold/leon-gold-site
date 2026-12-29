// The ring as a true body in the browser: its form is computed, its light is traced. No model, no picture, no library.
// Every point of the gold reflects a studio of soft lamps (env). A ray that meets the ring again inside is reflected again, up to three times: that is what makes gold deep. Near the rim both answers are blended, otherwise a hard copper-coloured stripe runs along the inside.
// The floating beads are gold too and mirror the same lamps.
export const RING3D = (() => {
  const LIGHTS = 6, COMMON = `#version 300 es
precision highp float;
uniform vec4 uLens;        // focal length and distance of the eye (px, ring units), middle of the ring on the canvas (px)
uniform vec2 uRes; uniform vec3 uBody; uniform mat3 uRot;      // uBody: inner radius, thickness, half width
vec4 lens(vec3 p) { float d = uLens.y - p.z; vec2 c = (uLens.zw + p.xy * uLens.x / max(d, .001)) / uRes * 2. - 1.; float w = d; return vec4(c * w, (d - 6.) * .1 * w, w); }`;
  const STUDIO = `
uniform mat3 uLamp[${LIGHTS}]; uniform vec4 uSize[${LIGHTS}]; uniform vec3 uTone[${LIGHTS}]; uniform vec4 uRoom; uniform float uWarm;      // uRoom: light from below, from the side, from above, share of paper
vec3 env(vec3 d, float blur) {
  float y = d.y * .5 + .5; vec3 c = vec3(mix(mix(uRoom.x, uRoom.y, smoothstep(.0, .52, y)), uRoom.z, smoothstep(.45, 1., y)));
  c *= mix(mix(vec3(1.), vec3(1., .84, .70), uWarm), vec3(1., .985, .95), uRoom.w); c *= 1. - .82 * smoothstep(.80, .96, d.z);                          // whoever looks stands in the dark: that gives the gold its contrast
  for (int i = 0; i < ${LIGHTS}; i++) { vec3 q = d * uLamp[i]; if (q.z <= .02) continue; vec2 u = abs(q.xy / q.z), e = uSize[i].xy; float b = uSize[i].w + blur * 1.6; vec2 s = 1. - smoothstep(e - b, e + b, u); vec2 g = u / e; c += uTone[i] * uSize[i].z * s.x * s.y * (.30 + .70 * exp(-dot(g, g) * 1.5)); }      // bright in its middle, soft towards its edge, like a true soft box
  return c; }
vec3 neutral(vec3 c) {     // tone curve made for goods: colours stay true, only the brightest lights go to white
  float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float n = 1. - .0576 / (p - .52); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.09 * (p - n) + 1.)); }
vec3 srgb(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }`;
  const VS = COMMON + `
in vec4 aCut; in float aTurn; uniform float uMirror; out vec3 vP, vN; out vec2 vZ; invariant gl_Position;
void main() {
  float W = uBody.z, T = uBody.y * .5, rc = min(.052, W * .4), z = aCut.x * (W - rc) + aCut.z * rc, y = aCut.y * (T - rc) + aCut.w * rc, u = z / W, a = abs(u), out1 = step(0., aCut.y);
  y += out1 > .5 ? -.030 * pow(a, 2.4) : .024 * a * a * a; float slope = (out1 > .5 ? -.072 * pow(a, 1.4) : .072 * a * a) * sign(u) / W;
  float r = uBody.x + T + y, c = cos(aTurn), s = sin(aTurn); vec2 n = normalize(vec2(aCut.z - slope * aCut.w, aCut.w));
  vP = vec3(r * c, r * s, z); vN = vec3(n.y * c, n.y * s, n.x); vZ = vec2(u, aCut.w); vec3 w = uRot * vP; if (uMirror > -8.) w.y = 2. * uMirror - w.y; gl_Position = lens(w); }`;
  const FS = COMMON + STUDIO + `
in vec3 vP, vN; in vec2 vZ; out vec4 o; uniform vec4 uCut; uniform vec3 uGoldA, uGoldB; uniform float uWave, uGrow, uMirror, uStem, uAlpha; uniform sampler2D uMask; uniform vec4 uMaskBox;
vec2 hash(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec3 gold; vec3 F(float c) { return gold + (1. - gold) * pow(1. - clamp(c, 0., 1.), 5.); }
vec3 look(vec3 p, vec3 d, float blur) {                    // p, d in the ring's own space
  vec3 w = uRot * d, k = vec3(1.), sum = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float a = dot(d.xy, d.xy), b = dot(p.xy, d.xy), R = uBody.x + .006, q = b * b - a * (dot(p.xy, p.xy) - R * R); if (a < 1e-4 || q < 0.) break; float t = (-b + sqrt(q)) / a; vec3 h = p + d * t;
    float rim = smoothstep(.98, .66, abs(h.z) / uBody.z); if (t < .02 || rim <= 0. || dot(p.xy, p.xy) > (R + .03) * (R + .03)) break;                         // it leaves the ring
    if (uStem > 0.) { vec3 P = uRot * p; float l = dot(w.xz, w.xz), e = -dot(P.xz, w.xz) / l; if (e > 0. && e < t && length(P.xz + w.xz * e) < uStem) return sum + k * vec3(.92, .89, .82); }      // the letter that wears the ring is seen in it
    vec3 n = vec3(-normalize(h.xy), 0.); n.z = -.07 * h.z / uBody.z; n = normalize(n); if (rim < .995) sum += k * (1. - rim) * env(normalize(w), blur); k *= rim * pow(F(-dot(d, n)), vec3(.22)); d = reflect(d, n); p = h + n * .004; w = uRot * d; blur += .16; }
  return sum + k * env(normalize(w), blur); }
void main() {
  float th = atan(vP.y, vP.x), u = vZ.x, au = abs(u), W = uBody.z, r = length(vP.xy); if (uGrow < 1. && fract(th / 6.28318 + .25) > uGrow) discard;
  vec3 N = normalize(vN), Tt = vec3(-sin(th), cos(th), 0.), Tz = vec3(0., 0., 1.); float deep = 1.;
  if (vZ.y > .2) {                                         // outside: flutes, the fine line beside the rim, hammer strokes
    float face = smoothstep(.2, .75, vZ.y), x = (44. * th + 8.55 * u) * .5, k = smoothstep(.655, .605, au), c = cos(x), e = clamp((22. * length(fwidth(vP.xy)) / r + 4.3 * fwidth(u)) * .8, .035, 1.), sg = c / sqrt(c * c + e * e), cav = 1. - abs(c), D = uCut.x * 1.6, ds = sg * sin(x);
    float hT = -D * k * ds * 22. / r, hZ = -D * k * ds * 4.275 / W + D * cav * sign(u) * 20. * smoothstep(.66, .63, au) * smoothstep(.60, .63, au) / W * .6;
    float g = clamp(1. - abs(au - .70) / .035, 0., 1.); hZ += uCut.y * .0045 * 6. * g * (1. - g) / .035 * sign(au - .70) * sign(u) / W; deep = 1. - k * smoothstep(.45, 1., cav) * .62 * step(.0005, uCut.x) - uCut.y * .35 * g;
    if (uCut.z > .001) { vec2 q = vec2(th / 6.28318 * 34., u * 1.9 + 7.3), ip = floor(q), s = vec2(0.); float sum = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 cl = ip + vec2(i, j), h = hash(vec2(mod(cl.x, 34.), cl.y)), v = q - cl - .15 - .7 * h; float wg = exp(-dot(v, v) * 9.); s += v * wg * (.7 + .6 * h.y); sum += wg; } s /= sum; hT += uCut.z * s.x; hZ += uCut.z * s.y; }
    N = normalize(N - (Tt * hT + Tz * hZ) * face); }
  N = normalize(N + .0014 * (sin(vP.yzx * 23. + 1.7) + sin(vP.zxy * 41.)));                                                  // no made thing is perfectly even
  vec3 P = uRot * vP, eye = vec3(0., uMirror > -8. ? 2. * uMirror : 0., uLens.y), V = normalize(eye - P), Vo = V * uRot; if (dot(N, Vo) < .02) N = normalize(N + Vo * (.03 - dot(N, Vo)));
  float side = uWave + .05 * sin(P.y * 5.), m = smoothstep(-.06, .06, side - P.x), fire = exp(-pow((side - P.x) * 13., 2.)); gold = mix(uGoldA, uGoldB, m);
  vec3 R = reflect(-Vo, N); float blur = clamp(length(fwidth(R)) * .55, .012, .5); vec3 col = F(dot(N, Vo)) * look(vP + N * .004, R, blur); col *= mix(gold * .55, vec3(1.), deep); col += fire * vec3(1.6, 1.25, .8) * step(-1.6, uWave) * step(uWave, 1.6);
  if (uGrow < 1.) col += vec3(3., 1.7, .6) * (1. - .85 * uRoom.w) * smoothstep(.05, 0., uGrow - fract(th / 6.28318 + .25));      // the glowing cut; hardly seen by day
  float al = uAlpha; if (uMirror > -8.) al *= .42 * exp((uMirror - P.y) * 1.9);
  if (uMaskBox.z > 0. && P.z < 0.) { vec2 m2 = (gl_FragCoord.xy - uMaskBox.xy) / uMaskBox.zw; if (all(greaterThan(m2, vec2(0.))) && all(lessThan(m2, vec2(1.)))) al *= 1. - texture(uMask, vec2(m2.x, 1. - m2.y)).a; }
  o = vec4(srgb(neutral(col)) * al, al); }`;
  const BVS = COMMON + `
in vec4 aSeed; in vec3 aA, aB; uniform float uTime, uScroll, uGather, uDpr, uSwirl, uThin, uForm, uStep, uFloat; uniform vec2 uFinger; out float vKind, vFade, vTw, vSoft; out vec3 vCut;
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main() {
  float big = step(.93, aSeed.w), mid = step(.66, aSeed.w) * (1. - big), depth = .25 + .75 * aSeed.z, t = uTime * (.25 + .5 * aSeed.y);
  vec2 p = vec2(aSeed.x + .02 * sin(t * .9 + aSeed.z * 40.) + .012 * sin(t * 2.1 + aSeed.w * 90.), fract(aSeed.y + uTime * .006 * depth + uScroll * depth * .55 + .02 * sin(t + aSeed.x * 50.))); p.y = p.y * 1.16 - .08; p *= uRes;
  // the place in the word: aA is this ball in the first word, aB in the next one; on the way from word to word they loosen a little
  vec2 up = vec2(1., -1.) * uDpr, o0 = vec2(0., uRes.y); float ga = step(.01, aA.z), gb = step(.01, aB.z), st = ease(uStep * 1.5 - aSeed.z * .5), has = mix(ga, gb, st), loose = sin(3.1416 * st) * .42;
  vec2 w = mix(mix(p, o0 + aA.xy * up, ga), mix(p, o0 + aB.xy * up, gb), st); w = mix(w, p, loose); w += .7 * uDpr * vec2(sin(uTime * 1.3 + aSeed.x * 60.), cos(uTime * 1.1 + aSeed.y * 60.)) * (.3 + aSeed.w);
  float f = ease(uForm * 1.75 - aSeed.z * .45 - .30 * abs(w.x / uRes.x - .5) * 2.); vec2 way = w - p; vec2 q2 = p + way * f + vec2(-way.y, way.x) * sin(3.1416 * f) * .22 * (aSeed.x - .3); float in1 = f * has;
  float a = aSeed.x * 6.28318 * 7. + uSwirl, g = smoothstep(aSeed.z * .45, aSeed.z * .45 + .55, uGather); vec3 q = uRot * (vec3(cos(a + (1. - g) * 2.6), sin(a + (1. - g) * 2.6), 0.) * (uBody.x + uBody.y) + vec3(0., 0., (aSeed.y - .5) * 2. * uBody.z)); vec4 c = lens(q); p = mix(q2, (c.xy / c.w * .5 + .5) * uRes, g);
  vec2 e = p - uFinger; float l = length(e) / (90. * uDpr); p += normalize(e + .01) * 46. * uDpr * mix(depth, .55 + .45 * depth, in1) * exp(-l * l);                                 // they give way to the finger and come back
  float s = big > .5 ? mix(8., 17., aSeed.z) : mid > .5 ? mix(3., 7.5, aSeed.z) : mix(1., 2.2, aSeed.z), base = float(gl_VertexID) < uFloat ? uThin * (big > .5 ? .55 : mid > .5 ? .95 : .8) : 0.; s = mix(s * 1.15, 2. * mix(aA.z, aB.z, st), in1); s = mix(s, min(s, 4.), g);
  vKind = in1 > .25 ? 1. : big * 2. + mid; vFade = mix(base, 1., smoothstep(.05, .6, in1)) * (1. - .85 * smoothstep(.8, 1., uGather)); vTw = .55 + .45 * sin(uTime * (1.2 + 2.6 * aSeed.x) + aSeed.y * 60.); vSoft = vKind > 1.5 ? .55 : clamp(2.4 / (s * uDpr), .04, .9);
  vCut = vec3(vKind > .5 && vKind < 1.5 && s > 4.6 ? step(.45, fract(aSeed.x * 37.)) : 0., aSeed.x * 40. + uTime * (.35 + .5 * aSeed.y) + uScroll * 5., aSeed.y * 1.6 - .8);      // every second larger ball is cut, and all of them turn
  gl_PointSize = max(s * uDpr, 1.); gl_Position = vec4(p / uRes * 2. - 1., 0., 1.); }`;
  const BFS = COMMON + STUDIO + `
in float vKind, vFade, vTw, vSoft; in vec3 vCut; out vec4 o; uniform vec3 uGoldB; uniform float uDpr;
void main() { vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float l = dot(q, q); if (l > 1.) discard;
  if (vKind < .5) { float a = (1. - l) * (1. - l) * vFade * vTw; o = vec4(srgb(mix(uGoldB, vec3(1.), .35 * (1. - uRoom.w)) * mix(1., .55, uRoom.w)) * a, a); return; }
  vec3 n = vec3(q, sqrt(max(0., 1. - l))), n0 = n; float edge = 0.;
  if (vCut.x > .5) {       // cut like a bead: flat faces in rows, every second row moved by half a face; each face throws back another lamp
    float a = vCut.y, b = vCut.z; mat3 M = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)) * mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b)); vec3 k = M * n; float la = asin(clamp(k.y, -1., 1.)) / .5236, row = floor(la + .5), lc = row * .5236, m = max(3., floor(10. * cos(lc) + .5)), lo = atan(k.z, k.x) / 6.28318 * m + .5 * mod(row, 2.), cell = (floor(lo) + .5 - .5 * mod(row, 2.)) / m * 6.28318;
    vec3 fn = vec3(cos(lc) * cos(cell), sin(lc), cos(lc) * sin(cell)); edge = smoothstep(.36, .5, max(abs(la - row), abs(fract(lo) - .5))); n = normalize(mix(fn * M, n, .16)); }
  vec3 r = reflect(vec3(0., 0., -1.), n), g = uGoldB + (1. - uGoldB) * pow(1. - n.z, 5.), c = g * env(r, vKind > 1.5 ? .55 : vCut.x > .5 ? .06 : .035); c = mix(c, c * uGoldB, .35 * (1. - n0.z)); c = c * (1. + 1.1 * vCut.x * step(.9, dot(n, n0))) + g * edge * .10;      // the others are mirrors
  float a = vFade * (1. - smoothstep(1. - vSoft, 1., l)); o = vec4(srgb(neutral(c)) * a, a); }`;
  const FLAT = `#version 300 es
precision highp float; in vec2 aQ; uniform vec4 uBox; uniform vec2 uRes; out vec2 q; void main() { q = aQ; gl_Position = vec4((uBox.xy + aQ * uBox.zw) / uRes * 2. - 1., 0., 1.); }`;
  const SHADE = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform int uKind; uniform vec4 uInk, uOval; uniform vec2 uRes; uniform sampler2D uMask;
void main() { float a = 0.; vec2 c = q * 2. - 1.;
  if (uKind == 0) a = uInk.a * (.62 * exp(-dot(c, c) * 3.4) + .75 * exp(-dot(c * vec2(3.2, 2.2), c * vec2(3.2, 2.2)) * 2.2));                       // shadow on the ground
  else if (uKind == 1) a = uInk.a * exp(-dot(c, c) * 2.6);                                                                                         // glow behind
  else { vec2 p = (gl_FragCoord.xy - uOval.xy) / uOval.zw; float y = -sqrt(max(0., 1. - p.x * p.x)); float d = (y - p.y); a = uInk.a * texture(uMask, vec2(q.x, 1. - q.y)).a * smoothstep(1.02, .62, abs(p.x)) * smoothstep(-.1, .5, d) * exp(-max(0., d - .5) * .9); }      // the ring's shadow on the letter
  if (uKind != 2) a *= smoothstep(1., .82, max(abs(c.x), abs(c.y))); o = vec4(uInk.rgb * a, a); }`;
  const HOLE = COMMON + `
in float aTurn; void main() { gl_Position = lens(uRot * vec3(vec2(cos(aTurn), sin(aTurn)) * uBody.x * 1.004, -uBody.z * .9)); }`, ONE = `#version 300 es
precision highp float; uniform vec4 uInk; out vec4 o; void main() { o = vec4(uInk.rgb * uInk.a, uInk.a); }`;

  const rot = (x, y, z) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]; };      // columns; spin around its own axis first, then turn, then tilt
  const lamp = (az, el) => { const c = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], l = Math.hypot(c[2], c[0]) || 1, t = [c[2] / l, 0, -c[0] / l]; return [...t, c[1] * t[2] - c[2] * t[1], c[2] * t[0] - c[0] * t[2], c[0] * t[1] - c[1] * t[0], ...c]; };

  return (canvas, { beads = 260, grains = 0 } = {}) => {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true, powerPreference: "high-performance" }); if (!gl) return null;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "aCut"); gl.bindAttribLocation(p, 1, "aTurn"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const at = {}; return { p, u: n => at[n] ??= gl.getUniformLocation(p, n), a: n => gl.getAttribLocation(p, n) }; };
    let said = [], spots = [], P, B, Q, H, D, vao, vb, vq, vh, count, tex;
    const buffer = (pr, name, data, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const l = pr.a(name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
    const place = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; }, slot = (name, i) => { const l = B.a(name); if (spots[i]) { gl.bindBuffer(gl.ARRAY_BUFFER, spots[i]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); } else gl.disableVertexAttribArray(l); };
    const build = () => {
      P = prog(VS, FS); B = prog(BVS, BFS); Q = prog(FLAT, SHADE); H = prog(HOLE, ONE); D = prog(VS, ONE); gl.cullFace(gl.BACK);
      const cut = [], arc = (z, y, a0) => { for (let i = 0; i <= 7; i++) { const a = a0 + i / 7 * Math.PI / 2; cut.push([z, y, Math.cos(a), Math.sin(a)]); } }; arc(1, 1, 0); for (let i = 1; i < 26; i++) cut.push([1 - 2 * i / 26, 1, 0, 1]); arc(-1, 1, Math.PI / 2); arc(-1, -1, Math.PI); for (let i = 1; i < 14; i++) cut.push([-1 + 2 * i / 14, -1, 0, -1]); arc(1, -1, Math.PI * 1.5);
      const M = cut.length, N = 220, c = new Float32Array((N + 1) * M * 4), t = new Float32Array((N + 1) * M), ix = new Uint16Array(N * M * 6); let k = 0; for (let j = 0; j <= N; j++) for (let i = 0; i < M; i++) { c.set(cut[i], (j * M + i) * 4); t[j * M + i] = j / N * Math.PI * 2; if (j < N) { const a = j * M + i, b = j * M + (i + 1) % M; ix.set([a, b, a + M, b, b + M, a + M], k); k += 6; } } count = k;
      vao = gl.createVertexArray(); gl.bindVertexArray(vao); buffer(P, "aCut", c, 4); buffer(P, "aTurn", t, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; vb = gl.createVertexArray(); gl.bindVertexArray(vb); buffer(B, "aSeed", Float32Array.from({ length: Math.max(beads, grains) * 4 }, rnd), 4); spots = said.map(place);
      vq = gl.createVertexArray(); gl.bindVertexArray(vq); buffer(Q, "aQ", new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2); vh = gl.createVertexArray(); gl.bindVertexArray(vh); buffer(H, "aTurn", Float32Array.from({ length: 96 }, (_, i) => i / 96 * Math.PI * 2), 1);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }; build();
    let word = null; const mask = c => { word = c; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
    canvas.addEventListener("webglcontextlost", e => e.preventDefault()); canvas.addEventListener("webglcontextrestored", () => { build(); if (word) mask(word); });

    // the studio: a tall key lamp that can walk, its small companion, a roof, two rims from behind, a low fill; on paper the room itself is bright and dark cards give the contrast
    const studio = (pr, key, paper, gold) => { gl.uniform1f(pr.u("uWarm"), Math.min(1, 1.35 * (1 - gold[2] / gold[0]))); const m = (a, b) => a + (b - a) * paper, L = [[key, .22, .36, 1.2, m(3.6, 2.6), .09, [1, .96, .90]], [key + 2.5, .12, .15, 1.3, m(2.2, 1.4), .04, [1, .98, .95]], [.2, 1.30, 1.15, .66, m(1.9, 1.7), .16, [1, .98, .95]], [-2.35, .30, .38, 1.4, m(2.6, 1.2), .10, [1, .95, .88]], [2.45, .18, .28, 1.3, m(2.3, 1.1), .08, [.96, .98, 1]], [.5, -.62, .95, .18, m(.60, .4), .10, [1, .90, .78]]];
      gl.uniformMatrix3fv(pr.u("uLamp"), false, L.flatMap(l => lamp(l[0], l[1]))); gl.uniform4fv(pr.u("uSize"), L.flatMap(l => [l[2], l[3], l[4], l[5]])); gl.uniform3fv(pr.u("uTone"), L.flatMap(l => l[6])); gl.uniform4f(pr.u("uRoom"), m(.022, .25), m(.070, .15), m(.20, .66), paper); };
    const view = (pr, s) => { gl.uniform4f(pr.u("uLens"), s.f * dpr, s.eye, s.x * dpr, canvas.height - s.y * dpr); gl.uniform2f(pr.u("uRes"), canvas.width, canvas.height); gl.uniform3f(pr.u("uBody"), s.R, s.T, s.W); gl.uniformMatrix3fv(pr.u("uRot"), false, rot(s.rx, s.ry, s.rz)); };
    let dpr = 1;
    const ring = (s, mirror = -9) => { gl.useProgram(P.p); view(P, s); studio(P, s.key, s.paper, s.goldB); gl.uniform4f(P.u("uCut"), s.flute, s.line, s.hammer, 0); gl.uniform3fv(P.u("uGoldA"), s.goldA); gl.uniform3fv(P.u("uGoldB"), s.goldB); gl.uniform1f(P.u("uWave"), s.wave); gl.uniform1f(P.u("uGrow"), s.grow ?? 1); gl.uniform1f(P.u("uMirror"), mirror); gl.uniform1f(P.u("uStem"), s.stem || 0); gl.uniform1f(P.u("uAlpha"), s.alpha ?? 1); const b = s.box && s.stem ? s.box : [0, 0, 0, 0]; gl.uniform4f(P.u("uMaskBox"), b[0] * dpr, canvas.height - (b[1] + b[3]) * dpr, b[2] * dpr, b[3] * dpr); gl.uniform1i(P.u("uMask"), 0);
      gl.bindVertexArray(vao); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.frontFace(mirror > -8 ? gl.CW : gl.CCW); const body = () => gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      if ((s.grow ?? 1) >= 1) { gl.useProgram(D.p); view(D, s); gl.uniform1f(D.u("uMirror"), mirror); gl.colorMask(false, false, false, false); body(); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.useProgram(P.p); }      // first only its place, then the light: every point is computed once, not for each wall behind it
      body(); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); };
    const flat = (kind, ink, [x, y, w, h], oval) => { gl.useProgram(Q.p); gl.uniform2f(Q.u("uRes"), canvas.width, canvas.height); gl.uniform4f(Q.u("uBox"), x * dpr, canvas.height - (y + h) * dpr, w * dpr, h * dpr); gl.uniform1i(Q.u("uKind"), kind); gl.uniform4fv(Q.u("uInk"), ink); if (oval) gl.uniform4f(Q.u("uOval"), oval[0] * dpr, canvas.height - oval[1] * dpr, oval[2] * dpr, oval[3] * dpr); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const dust = (s, m, from, to) => { gl.useProgram(B.p); view(B, s); studio(B, s.key, m.paper ?? s.paper, s.goldB); gl.uniform3fv(B.u("uGoldB"), s.goldB); gl.uniform1f(B.u("uTime"), m.time); gl.uniform1f(B.u("uScroll"), m.scroll); gl.uniform1f(B.u("uGather"), m.gather || 0); gl.uniform1f(B.u("uThin"), m.thin ?? 1); gl.uniform1f(B.u("uDpr"), dpr); gl.uniform1f(B.u("uSwirl"), s.rz); gl.uniform2f(B.u("uFinger"), (m.fx ?? -999) * dpr, canvas.height - (m.fy ?? -999) * dpr); gl.uniform1f(B.u("uFloat"), beads); gl.uniform1f(B.u("uForm"), m.form || 0); gl.uniform1f(B.u("uStep"), m.step || 0); gl.bindVertexArray(vb); slot("aA", m.form ? m.a : -1); slot("aB", m.form ? m.b ?? m.a : -1); gl.drawArrays(gl.POINTS, from, to - from); };
    return {
      gl, mask, words(list) { spots.forEach(b => gl.deleteBuffer(b)); said = list; spots = list.map(place); }, get dpr() { return dpr; },
      size(w, h, d) { dpr = d; const W = Math.round(w * d), Hh = Math.round(h * d); if (canvas.width !== W || canvas.height !== Hh) { canvas.width = W; canvas.height = Hh; } gl.viewport(0, 0, W, Hh); },
      // s: the ring · m: the beads and the time · inner: another ring that is seen through the hole, on its own ground
      draw(s, m = {}, inner = null) {
        gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); const px = s.f / s.eye * (s.R + s.T), half = Math.round(beads * .55);
        if (s.glow) flat(1, [...s.glowInk, s.glow], [s.x - px * 2.4 + s.glowX * px, s.y - px * 2.4, px * 4.8, px * 4.8]); if (m.time !== undefined) { dust(s, m, 0, half); if (m.form) dust(s, m, beads, grains); }
        if (inner) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.useProgram(H.p); view(H, s); gl.uniform4fv(H.u("uInk"), inner.ground); gl.bindVertexArray(vh); gl.drawArrays(gl.TRIANGLE_FAN, 0, 96); gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); ring(inner); gl.disable(gl.STENCIL_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); }
        if (s.floor) { const y = s.y + px * (s.floorAt ?? 1); if (s.mirror) ring({ ...s, alpha: (s.alpha ?? 1) * s.mirror, stem: 0 }, -(s.floorAt ?? 1) * (s.R + s.T)); gl.clear(gl.DEPTH_BUFFER_BIT); if (s.spill) flat(1, [...s.goldB.map(v => v * .9), s.spill], [s.x - px * 1.5 - Math.sin(s.key) * px * .8, y - px * .22, px * 3, px * .62]); if (s.shadow) flat(0, [...s.shadowInk, s.shadow], [s.x - px * 1.5, y - px * .17, px * 3, px * .34]); }
        if (s.alpha !== 0 && s.grow !== 0) { if (s.stem && s.box) flat(2, [.10, .055, .01, .62], s.box, [s.x, s.y, px * 1.0, px * Math.abs(Math.cos(s.rx))]); ring(s); }
        if (m.time !== undefined) dust(s, m, half, beads); } }; }; })();
