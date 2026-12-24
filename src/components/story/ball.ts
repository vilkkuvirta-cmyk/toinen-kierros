/** Kolmiulotteinen golfpallo pienellä WebGL-varjostimella. Piirretään omaan kankaaseen ja kopioidaan animaatioon. */

export type BallLook = {
  /** Säde pikseleinä. */
  r: number;
  /** Kierto pysty- ja vaaka-akselin ympäri sekä kallistus, radiaaneina. */
  yaw: number; pitch: number; roll: number;
  /** Lian määrä 0–1 ja kuinka pitkälle pesu on edennyt vasemmalta oikealle 0–1. */
  dirt: number; wash: number;
  /** Vedenpinnan korkeus pallon keskeltä mitattuna, säteinä. Pinnan alla oleva osa tummuu. */
  surface: number;
};

const VERT = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a * 1.04; gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform mat3 uRot; uniform float uPx, uDirt, uWash, uSurf, uTime; uniform sampler2D uMark;
const float PI = 3.14159265, PHI = 1.61803399, N = 336.;

float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return noise(p)*.52 + noise(p*2.1+3.)*.27 + noise(p*4.3+7.)*.14 + noise(p*9.1+1.)*.07; }

/* Lähin kuoppa: pallon pinnalle tasaisesti jaetut pisteet (spherical Fibonacci). */
vec3 nearest(vec3 p){
  float m = 1. - 1./N, phi = min(atan(p.y, p.x), PI), ct = p.z;
  float k = max(2., floor(log(N * PI * sqrt(5.) * max(1e-4, 1. - ct*ct)) / log(PHI + 1.)));
  float fk = pow(PHI, k) / sqrt(5.);
  vec2 F = vec2(round(fk), round(fk * PHI));
  vec2 ka = 2. * F / N, kb = 2. * PI * (fract((F + 1.) * PHI) - (PHI - 1.));
  mat2 iB = mat2(ka.y, -ka.x, kb.y, -kb.x) / (ka.y*kb.x - ka.x*kb.y);
  vec2 c = floor(iB * vec2(phi, ct - m));
  float d = 8.; vec3 best = p;
  for (int s = 0; s < 4; s++) {
    float i = clamp(dot(F, vec2(float(s - 2*(s/2)), float(s/2)) + c), 0., N - 1.);
    float ph = 2. * PI * fract(i * PHI), z = m - 2.*i/N, st = sqrt(max(0., 1. - z*z));
    vec3 q = vec3(cos(ph)*st, sin(ph)*st, z); float sq = dot(q-p, q-p);
    if (sq < d) { d = sq; best = q; }
  }
  return best;
}

void main(){
  float r2 = dot(v, v), r = sqrt(r2), aa = 1.5 / uPx;
  float alpha = 1. - smoothstep(1. - aa, 1., r);
  if (alpha <= 0.) { o = vec4(0.); return; }
  vec3 n = vec3(v, sqrt(max(0., 1. - r2)));
  vec3 p = n * uRot;

  vec3 q = nearest(p); float d = length(q - p), R = .089;
  float show = smoothstep(9., 34., uPx);
  float inside = 1. - smoothstep(R*.86, R, d);
  float slope = (d / R) * inside * .46 + smoothstep(R*.80, R*.96, d) * (1. - smoothstep(R*.96, R*1.12, d)) * .10;
  vec3 dir = d > 1e-4 ? (q - p) / d : vec3(0.);
  vec3 nn = normalize(n + uRot * dir * slope * show);

  vec3 L = normalize(vec3(-.48, .66, .58)), V = vec3(0., 0., 1.);
  float dif = clamp(dot(nn, L) * .62 + .38, 0., 1.);
  float fill = clamp(dot(nn, normalize(vec3(.7, -.5, .4))), 0., 1.);
  float spec = pow(max(0., dot(reflect(-L, nn), V)), 46.);
  vec3 col = vec3(.985, .985, .975) * (.40 + .66 * dif) + fill * .05;
  col *= mix(1., .80, smoothstep(.62, 1., r) * smoothstep(-.4, 1., dot(v, vec2(.55, -.83))));
  col *= 1. - inside * show * .035;

  /* Painettu merkintä: numero ja tähtäysviiva. */
  if (p.x > .2) { vec4 m = texture(uMark, vec2(p.y, -p.z) / 1.1 + .5); col = mix(col, m.rgb * (.35 + .65*dif), m.a * .92); }

  /* Lika: lähtee pesussa vasemmalta oikealle. */
  float f = fbm(p * 2.7 + 4.), g = fbm(p * 7. + 11.);
  float edge = -1.35 + uWash * 2.75 + (g - .5) * .5;
  float left = smoothstep(edge - .10, edge + .10, v.x);
  float dirt = smoothstep(.62 - uDirt * .34, .80 - uDirt * .28, f + inside * .07 + (g - .5) * .22) * smoothstep(0., .25, uDirt) * left;
  float film = uDirt * left * .30;
  vec3 mud = mix(vec3(.20, .20, .145), vec3(.42, .40, .30), g) * (.42 + .72 * dif);
  col = mix(col, col * vec3(.80, .79, .66), film);
  col = mix(col, mud, dirt * .93);
  col += spec * mix(.62, .08, max(dirt, film));

  /* Vedenpinnan alla: tummempi, viileämpi ja elävä valo. */
  float under = 1. - smoothstep(uSurf - .03, uSurf + .03, v.y);
  float ca = pow(noise(vec3(v * 3.4 + uTime * .35, uTime * .5)), 3.) * max(0., nn.y + .25) * .75;
  col = mix(col, col * vec3(.46, .56, .58) + ca * vec3(.5, .6, .6), under);
  o = vec4(clamp(col, 0., 1.) * alpha, alpha);
}`;

function markTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d");
  if (!x) return c;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#c92a22";
  x.font = "italic 700 104px ui-sans-serif, system-ui, sans-serif";
  x.fillText("1", 256, 206);
  x.fillStyle = "#161616";
  x.fillRect(150, 300, 212, 9);
  x.beginPath(); x.moveTo(138, 304.5); x.lineTo(166, 288); x.lineTo(166, 321); x.fill();
  x.beginPath(); x.moveTo(374, 304.5); x.lineTo(346, 288); x.lineTo(346, 321); x.fill();
  return c;
}

export type BallPainter = { canvas: HTMLCanvasElement; paint: (look: BallLook, time: number) => number; lost: () => boolean; dispose: () => void };

/** Palauttaa null, jos selain ei tue WebGL 2:ta. Silloin animaatio käyttää kaupan piirrettyä palloa. */
export function createBall(maxRadius: number): BallPainter | null {
  const canvas = document.createElement("canvas");
  const size = Math.ceil(maxRadius * 2.08);
  canvas.width = canvas.height = size;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, markTexture());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const loc = { rot: u("uRot"), px: u("uPx"), dirt: u("uDirt"), wash: u("uWash"), surf: u("uSurf"), time: u("uTime") };

  return {
    canvas,
    paint(k, time) {
      if (gl.isContextLost()) return 0;
      const r = Math.min(k.r, maxRadius);
      const side = Math.max(4, Math.min(size, Math.ceil(r * 2.08)));
      // Pallo piirretään kankaan vasempaan yläkulmaan, jotta kopioitava ala on aina sama kuin side.
      gl.viewport(0, size - side, side, side);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const [cy, sy, cp, sp, cr, sr] = [Math.cos(k.yaw), Math.sin(k.yaw), Math.cos(k.pitch), Math.sin(k.pitch), Math.cos(k.roll), Math.sin(k.roll)];
      // Pallon oma x osoittaa katsojaan, y oikealle ja z ylös. Sarakkeet: mihin kukin akseli päätyy ruudulla.
      const turn = ([x, y, z]: number[]) => {
        const [x1, y1, z1] = [x * cy + z * sy, y, -x * sy + z * cy];
        const [x2, y2, z2] = [x1, y1 * cp - z1 * sp, y1 * sp + z1 * cp];
        return [x2 * cr - y2 * sr, x2 * sr + y2 * cr, z2];
      };
      gl.uniformMatrix3fv(loc.rot, false, new Float32Array([...turn([0, 0, 1]), ...turn([1, 0, 0]), ...turn([0, 1, 0])]));
      gl.uniform1f(loc.px, r);
      gl.uniform1f(loc.dirt, k.dirt);
      gl.uniform1f(loc.wash, k.wash);
      gl.uniform1f(loc.surf, k.surface);
      gl.uniform1f(loc.time, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return side;
    },
    lost: () => gl.isContextLost(),
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
