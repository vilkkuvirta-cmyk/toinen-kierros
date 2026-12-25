/**
 * Sovittaa tuotekuvan kaupan tyyliin: pallo keskelle, aina samankokoisena, valkoiselle taustalle ilman varjoa
 * ja suunnilleen samalla varjostuksella. Pallon merkintöihin ei kosketa. Toimii vain selaimessa.
 */

/** Pallon halkaisija kuvan leveydestä. */
const FILL = 0.85;
/** Vaaleiden pallojen alareuna tummennetaan enintään tähän kirkkauteen (0–255). */
const LOW_TARGET = 172;
const WHITE = 249;

type Circle = { x: number; y: number; r: number };

function circleFrom(a: number[], b: number[], c: number[]): Circle | null {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-6) return null;
  const [a2, b2, c2] = [a, b, c].map((p) => p[0] * p[0] + p[1] * p[1]);
  const x = (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d;
  const y = (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d;
  return { x, y, r: Math.hypot(a[0] - x, a[1] - y) };
}

/** Pienimmän neliösumman ympyrä (Kåsa). */
function fit(points: number[][]): Circle | null {
  const n = points.length, mx = points.reduce((s, p) => s + p[0], 0) / n, my = points.reduce((s, p) => s + p[1], 0) / n;
  let uu = 0, uv = 0, vv = 0, uz = 0, vz = 0, zz = 0;
  for (const p of points) {
    const u = p[0] - mx, v = p[1] - my, z = u * u + v * v;
    uu += u * u; uv += u * v; vv += v * v; uz += u * z; vz += v * z; zz += z;
  }
  const det = uu * vv - uv * uv;
  if (Math.abs(det) < 1e-6) return null;
  const a = (uz * vv - vz * uv) / det / 2, b = (vz * uu - uz * uv) / det / 2;
  return { x: mx + a, y: my + b, r: Math.sqrt(a * a + b * b + zz / n) };
}

/** Etsii yhden pallon valkoiselta taustalta. Palauttaa null, jos kuvassa on muuta (tumma tausta, monta palloa). */
export function findBall(px: Uint8ClampedArray, w: number, h: number): Circle | null {
  const dark = (x: number, y: number) => {
    const i = (Math.round(y) * w + Math.round(x)) * 4;
    return Math.min(px[i], px[i + 1], px[i + 2]) < WHITE;
  };
  let edge = 0, white = 0;
  for (let i = 0; i < w; i++) for (const y of [0, h - 1]) { edge++; if (!dark(i, y)) white++; }
  for (let i = 0; i < h; i++) for (const x of [0, w - 1]) { edge++; if (!dark(x, i)) white++; }
  if (white / edge < 0.8) return null;

  // Säteittäin ulkoa sisäänpäin: ensimmäinen kohta, jossa jokin alkaa.
  const cx = w / 2, cy = h / 2, far = Math.hypot(w, h) / 2, pts: number[][] = [];
  for (let k = 0; k < 720; k++) {
    const a = (k * Math.PI) / 360, dx = Math.cos(a), dy = Math.sin(a);
    for (let d = far; d > 4; d -= 0.5) {
      const x = cx + dx * d, y = cy + dy * d;
      if (x < 0 || y < 0 || x > w - 1 || y > h - 1) continue;
      if (dark(x, y) && dark(x - dx * 1.5, y - dy * 1.5)) { pts.push([x, y]); break; }
    }
  }
  if (pts.length < 300) return null;

  // Ympyrä, johon mahdollisimman moni piste osuu. Varjo ja reunan valkoiset kohdat jäävät ulkopuolelle.
  let best: number[][] = [], seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const near = (c: Circle, tol: number) => pts.filter((p) => Math.abs(Math.hypot(p[0] - c.x, p[1] - c.y) - c.r) < tol);
  for (let i = 0; i < 700; i++) {
    const c = circleFrom(pts[Math.floor(rnd() * pts.length)], pts[Math.floor(rnd() * pts.length)], pts[Math.floor(rnd() * pts.length)]);
    if (!c || c.r < Math.min(w, h) * 0.12 || c.r > Math.min(w, h) * 0.56) continue;
    const inliers = near(c, c.r * 0.012);
    if (inliers.length > best.length) best = inliers;
  }
  if (best.length < pts.length * 0.5) return null;
  const first = fit(best), ball = first && fit(near(first, first.r * 0.01));
  if (!ball) return null;
  // Jos pallon vieressä tai yläpuolella on muuta kuin valkoista, kuvassa on useampi pallo. Varjo jää pallon alle.
  let other = 0;
  for (let y = 0; y < Math.min(h, ball.y + ball.r * 0.6); y++) for (let x = 0; x < w; x++) {
    if (dark(x, y) && Math.hypot(x - ball.x, y - ball.y) > ball.r * 1.04) other++;
  }
  return other > ball.r * ball.r * 0.06 ? null : ball;
}

function median(values: number[]) {
  values.sort((a, b) => a - b);
  return values[values.length >> 1] ?? 255;
}

/**
 * Palauttaa sovitetun kuvan tai null, jos kuvasta ei löydy yhtä palloa valkoisella taustalla.
 * `same` kertoo, että kuva oli jo valmiiksi kaupan tyylinen.
 */
export function frameBall(source: ImageBitmap | HTMLImageElement, width: number, height: number): { canvas: HTMLCanvasElement; same: boolean } | null {
  const k = Math.min(1, 480 / Math.max(width, height));
  const probe = document.createElement("canvas");
  probe.width = Math.round(width * k);
  probe.height = Math.round(height * k);
  const p = probe.getContext("2d", { willReadFrequently: true })!;
  p.fillStyle = "#fff";
  p.fillRect(0, 0, probe.width, probe.height);
  p.imageSmoothingQuality = "high";
  p.drawImage(source, 0, 0, probe.width, probe.height);
  const px = p.getImageData(0, 0, probe.width, probe.height).data;
  const ball = findBall(px, probe.width, probe.height);
  if (!ball) return null;

  const r0 = ball.r / k;
  const side = Math.round(Math.min(1400, Math.max(600, (r0 * 2) / FILL)));
  const r = (side * FILL) / 2, c = side / 2, s = r / r0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, side, side);
  g.imageSmoothingQuality = "high";
  g.save();
  g.beginPath();
  g.arc(c, c, r * 0.996, 0, Math.PI * 2);
  g.clip();
  g.drawImage(source, c - (ball.x / k) * s, c - (ball.y / k) * s, width * s, height * s);

  // Vaalean pallon alareunaan sama pehmeä varjostus kuin muissa kuvissa.
  const low: number[] = [];
  for (let a = 0.2; a < 2.3; a += 0.02) for (const d of [0.86, 0.9, 0.94]) {
    const i = (Math.round(ball.y + Math.sin(a) * ball.r * d) * probe.width + Math.round(ball.x + Math.cos(a) * ball.r * d)) * 4;
    if (px[i] !== undefined) low.push((px[i] + px[i + 1] + px[i + 2]) / 3);
  }
  const tone0 = median(low), pale = Math.max(0, Math.min(1, (tone0 - 178) / 50));
  if (pale > 0) {
    // Kuva kerrottuna itsellään: kuopat erottuvat, mutta valkoinen pysyy valkoisena.
    const self = document.createElement("canvas");
    self.width = self.height = side;
    self.getContext("2d")!.drawImage(canvas, 0, 0);
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = pale;
    g.drawImage(self, 0, 0);
    g.globalAlpha = 1;
    const depth = Math.max(0.6, Math.min(1, LOW_TARGET / (tone0 * (1 - pale) + ((tone0 * tone0) / 255) * pale)));
    const shade = g.createRadialGradient(c - r * 0.16, c - r * 0.5, r * 0.5, c - r * 0.16, c - r * 0.5, r * 1.55);
    const tone = (f: number) => { const v = Math.round(255 * (1 - (1 - depth) * f)); return `rgb(${v},${v},${Math.min(255, v + 1)})`; };
    shade.addColorStop(0, tone(0));
    shade.addColorStop(0.45, tone(0.3));
    shade.addColorStop(0.8, tone(0.78));
    shade.addColorStop(1, tone(1.1));
    g.fillStyle = shade;
    g.fillRect(0, 0, side, side);
  }
  g.restore();
  const off = Math.max(Math.abs(ball.x / probe.width - 0.5), Math.abs(ball.y / probe.height - 0.5), Math.abs((ball.r * 2) / probe.width - FILL));
  return { canvas, same: width === height && off < 0.015 && pale < 0.1 };
}
