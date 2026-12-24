import { createBall, type BallLook } from "./ball";

/** Animaation pituus ja vaiheiden alkuhetket sekunteina. Kuva riippuu vain ajasta, joten mihin tahansa kohtaan voi hypätä. */
export const DURATION = 22.8;
export const STARTS = [0, 5, 10, 15] as const;
/** Pysäytetyt kuvat niille, jotka ovat vähentäneet liikettä laitteensa asetuksista. */
export const STILLS = [4.3, 8.2, 14.2, 21.4] as const;

// Piirtoala. Kapealla näytöllä reunat rajautuvat, joten tärkeä pysyy välillä x = 150–650.
const W = 800, H = 600, CX = 400;
const INK = "#0a0a0a";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => k * k * (3 - 2 * k);
const out = (k: number) => 1 - Math.pow(1 - k, 3);
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k: number) => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
const rnd = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

const HIT = 17.4, LAND = 19.0, DROP = 20.05;
const TEE = { x: 236, y: 455 }, CUP = { x: 566, y: 447 };

type Ball = Omit<BallLook, "surface"> & { x: number; y: number; visible: boolean };

/** Vedenpinnan ja pohjan korkeus ruudulla. Kamera seuraa palloa, joten ne liikkuvat. */
function water(t: number) {
  const push = smooth(seg(t, 2.2, 5));
  const rise = inOut(seg(t, 5.1, 7.1));
  return { surface: lerp(lerp(212, 150, push), 780, rise), floor: lerp(lerp(560, 545, push), 1180, rise) };
}

function ballAt(t: number): Ball {
  const b: Ball = { x: CX, y: 0, r: 22, yaw: 0, pitch: 0.12, roll: -0.12, dirt: 0, wash: 0, visible: true };
  if (t < 1) {
    const k = t;
    b.x = lerp(40, CX, k);
    b.y = lerp(190, 212, k) - Math.sin(k * Math.PI) * 130;
    b.pitch = -t * 14;
    return b;
  }
  if (t < 5.1) {
    const k = seg(t, 1, 3.3), s = 1 - Math.pow(1 - k, 2.1);
    const w = water(t);
    b.r = lerp(22, 52, smooth(seg(t, 1.2, 5)));
    b.y = lerp(212, w.floor - b.r + 7, s);
    b.x = CX + Math.sin((t - 1) * 3.1) * 15 * (1 - k);
    b.pitch = -14 + 14 * out(seg(t, 1, 3.6)) + 0.12;
    b.roll = lerp(0.5, -0.32, smooth(seg(t, 1, 3.6)));
    b.yaw = lerp(1.6, 0.35, out(seg(t, 1, 3.6)));
    b.dirt = smooth(seg(t, 2.6, 4.9));
    return b;
  }
  if (t < 15) {
    const k = inOut(seg(t, 5.1, 7.1));
    b.y = lerp(500, 262, k) + Math.sin((t - 7) * 1.5) * 4 * seg(t, 7, 8) * (1 - seg(t, 14, 15));
    b.r = lerp(52, 142, k);
    b.dirt = 1;
    b.wash = smooth(seg(t, 7.2, 9.3));
    const spin = inOut(seg(t, 5.3, 9.6));
    b.yaw = lerp(0.35, 0.35 + Math.PI * 2 - 0.55, spin) + Math.sin((t - 9.6) * 0.8) * 0.10 * seg(t, 9.6, 10.6) * (1 - seg(t, 14, 15));
    b.roll = lerp(-0.32, -0.12, spin);
    if (b.wash >= 1) b.dirt = 0;
    return b;
  }
  if (t < HIT) {
    const k = inOut(seg(t, 15, 16.3));
    b.x = lerp(CX, TEE.x, k);
    b.y = lerp(262, TEE.y - 28, k) - Math.sin(k * Math.PI) * 26;
    b.r = lerp(142, 19, k);
    b.yaw = -0.2 - k * 6.1;
    return b;
  }
  b.yaw = -6.3;
  if (t < LAND) {
    const k = seg(t, HIT, LAND);
    b.x = lerp(TEE.x, 496, k);
    b.y = lerp(TEE.y - 28, 440, k) - Math.sin(Math.pow(k, 0.88) * Math.PI) * 262;
    b.r = lerp(19, 9, out(k));
    b.pitch = k * 22;
    return b;
  }
  const k = seg(t, LAND, DROP), hop = k < 0.36 ? Math.sin((k / 0.36) * Math.PI) * 24 : k < 0.56 ? Math.sin(((k - 0.36) / 0.2) * Math.PI) * 7 : 0;
  b.r = 9;
  b.x = lerp(496, CUP.x, 1 - Math.pow(1 - k, 1.7));
  b.y = CUP.y - 8 - hop + seg(t, DROP, DROP + 0.16) * 24;
  b.pitch = 22 + k * 9;
  b.visible = t < DROP + 0.16;
  return b;
}

export type Scene = { resize: (w: number, h: number, dpr: number) => void; draw: (t: number) => void; dispose: () => void };

export function createScene(canvas: HTMLCanvasElement, price: string | null): Scene | null {
  const c = canvas.getContext("2d");
  if (!c) return null;
  const css = getComputedStyle(canvas);
  const sans = css.fontFamily || "system-ui, sans-serif";
  const serif = css.getPropertyValue("--font-display").trim() || css.getPropertyValue("--font-serif").trim() || "Georgia, serif";
  const fallback = new Image();
  fallback.src = "/pallo/valkoinen-mint.svg";
  let gl: ReturnType<typeof createBall> = null, scale = 1, ox = 0, oy = 0;

  const maxRadius = () => 142 * 1.62 * scale + 2;
  const paintBall = (b: Ball, t: number, surface: number, zoom = 1) => {
    const r = b.r * zoom;
    const side = gl?.paint({ ...b, r: r * scale, surface }, t) ?? 0;
    if (gl && side) {
      const half = r * 1.04;
      c.drawImage(gl.canvas, 0, 0, side, side, b.x - half, b.y - half, half * 2, half * 2);
    } else if (fallback.complete) {
      const half = r / 0.88;
      c.drawImage(fallback, b.x - half, b.y - half, half * 2, half * 2);
    }
  };
  const circle = (x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); };
  const vertical = (y0: number, y1: number, stops: [number, string][]) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    for (const [o, col] of stops) g.addColorStop(o, col);
    return g;
  };
  const hill = (y: number, amp: number, freq: number, phase: number, fill: string | CanvasGradient) => {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, y + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.3);
    c.lineTo(W, H);
    c.fillStyle = fill;
    c.fill();
  };
  const pill = (x: number, y: number, h: number, text: string, font: string, opts: { bg: string; fg: string; check?: number; line?: string }) => {
    c.font = font;
    const tw = c.measureText(text).width, icon = opts.check === undefined ? 0 : h * 0.62, w = tw + h * 0.95 + icon;
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    c.fillStyle = opts.bg;
    c.fill();
    if (opts.line) { c.strokeStyle = opts.line; c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = opts.fg;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(text, x - w / 2 + h * 0.47 + icon, y + 1);
    if (opts.check !== undefined) {
      const ix = x - w / 2 + h * 0.62, s = h * 0.15, k = opts.check;
      c.strokeStyle = opts.fg;
      c.lineWidth = 2.6;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      c.moveTo(ix - s * 1.3, y);
      c.lineTo(ix - s * 1.3 + s * clamp(k * 3), y + s * clamp(k * 3));
      if (k > 0.33) c.lineTo(ix - s * 0.3 + s * 2 * seg(k, 0.33, 1), y + s - s * 2.1 * seg(k, 0.33, 1));
      c.stroke();
    }
    return w;
  };

  /** Lampi: taivas, ranta, vesi, valonsäteet ja pohja. */
  const pond = (t: number, b: Ball) => {
    const { surface, floor } = water(t);
    c.fillStyle = vertical(0, 260, [[0, "#f1f1ef"], [1, "#e7e7e4"]]);
    c.fillRect(0, 0, W, H);
    const shore = surface - 212;
    c.save();
    c.globalAlpha = 1 - seg(t, 6.4, 7.2);
    c.translate(0, shore);
    hill(168, 16, 0.009, 0.6, "#d9d9d5");
    hill(192, 8, 0.014, 2.4, "#c4c4bf");
    c.restore();

    const wave = (x: number) => surface + Math.sin(x * 0.021 + t * 1.7) * 3.2 + Math.sin(x * 0.047 - t * 2.3) * 1.6
      - Math.sin(clamp((t - 1) * 1.1) * Math.PI) * 15 * Math.exp(-Math.pow((Math.abs(x - CX) - (t - 1) * 190) / 34, 2)) * (t > 1 ? 1 : 0);
    if (surface < H + 20) {
      c.save();
      c.beginPath();
      c.moveTo(0, H + 20);
      for (let x = 0; x <= W; x += 8) c.lineTo(x, wave(x));
      c.lineTo(W, H + 20);
      c.closePath();
      c.fillStyle = vertical(surface, Math.max(surface + 10, floor), [[0, "#33474b"], [0.35, "#1a282b"], [1, "#0a1012"]]);
      c.fill();
      c.clip();
      // Valonsäteet
      for (let i = 0; i < 6; i++) {
        const x = 120 + i * 120 + Math.sin(t * 0.5 + i * 2) * 26, w = 26 + rnd(i) * 46;
        const g = c.createLinearGradient(0, surface, 0, surface + 330);
        g.addColorStop(0, `rgba(214,236,238,${0.15 + 0.07 * Math.sin(t * 0.9 + i * 1.7)})`);
        g.addColorStop(1, "rgba(214,236,238,0)");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x, surface); c.lineTo(x + w, surface); c.lineTo(x + w - 90, surface + 340); c.lineTo(x - 90 - w * 0.8, surface + 340);
        c.fill();
      }
      // Leijuva hiukkanen kerrallaan syvyyttä
      for (let i = 0; i < 46; i++) {
        const x = (rnd(i, 1) * W + t * (4 + rnd(i, 2) * 8)) % W, y = surface + 24 + rnd(i, 3) * (floor - surface);
        circle(x, y + Math.sin(t + i) * 5, 0.8 + rnd(i, 4) * 1.6);
        c.fillStyle = `rgba(226,238,238,${0.10 + rnd(i, 5) * 0.22})`;
        c.fill();
      }
      // Vesikasvit
      for (let i = 0; i < 15; i++) {
        const side = i % 2 ? 1 : -1, x = CX + side * (150 + rnd(i, 6) * 250), h = 70 + rnd(i, 7) * 150, sway = Math.sin(t * 1.1 + i) * 14;
        c.strokeStyle = i % 3 ? "#0d1719" : "#17262a";
        c.lineWidth = 4 + rnd(i, 8) * 6;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x, floor + 10);
        c.quadraticCurveTo(x + sway * 0.2, floor - h * 0.5, x + sway + side * 12, floor - h);
        c.stroke();
      }
      // Pohja ja muut sinne unohtuneet pallot
      const bed = (x: number, d: number) => floor + d + Math.sin(x * 0.017 + d) * 7;
      for (const [d, col] of [[-12, "#0e1618"], [6, "#070b0c"]] as const) {
        if (d === 6) for (const [x, r, a] of [[246, 17, 0.40], [548, 21, 0.46], [604, 14, 0.30], [170, 13, 0.24]]) {
          const y = bed(x, -2) - r * 0.35;
          const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 1, x, y, r);
          g.addColorStop(0, `rgba(196,206,196,${a})`); g.addColorStop(1, `rgba(70,84,80,${a})`);
          circle(x, y, r); c.fillStyle = g; c.fill();
        }
        c.beginPath();
        c.moveTo(0, H + 700);
        for (let x = 0; x <= W; x += 16) c.lineTo(x, bed(x, d));
        c.lineTo(W, H + 700);
        c.fillStyle = col;
        c.fill();
      }
      c.restore();
      // Pinnan kiilto
      c.beginPath();
      for (let x = 0; x <= W; x += 8) if (x) c.lineTo(x, wave(x)); else c.moveTo(x, wave(x));
      c.strokeStyle = "rgba(255,255,255,.75)";
      c.lineWidth = 2.2;
      c.stroke();
    }
    // Kaislat rannassa
    if (surface < H + 160) {
      c.save();
      c.globalAlpha = 1 - seg(t, 5.8, 6.6);
      for (let i = 0; i < 12; i++) {
        const side = i % 2 ? 1 : -1, x = CX + side * (196 + rnd(i, 11) * 150), h = 54 + rnd(i, 12) * 80, sway = Math.sin(t * 1.3 + i * 0.9) * 5;
        c.strokeStyle = "#1b2426"; c.lineCap = "round"; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(x, surface + 5); c.quadraticCurveTo(x, surface - h * 0.6, x + sway + side * 5, surface - h); c.stroke();
        if (i % 3 === 0) { c.lineWidth = 7.5; c.beginPath(); c.moveTo(x + sway * 0.8 + side * 3.6, surface - h * 0.80); c.lineTo(x + sway + side * 5, surface - h); c.stroke(); }
      }
      c.restore();
    }

    // Varjo ja muta, kun pallo osuu pohjaan
    const settle = seg(t, 3.0, 4.4);
    paintBall(b, t, (b.y - surface) / b.r);
    if (settle > 0 && t < 5.6) {
      c.save();
      c.globalAlpha = seg(t, 2.9, 3.3) * (1 - seg(t, 5.1, 5.4));
      c.fillStyle = "#070b0c";
      c.beginPath(); c.ellipse(b.x, floor + 8, b.r * 1.5, 13, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      for (let i = 0; i < 16; i++) {
        const k = out(settle), side = rnd(i, 21) * 2 - 1;
        circle(b.x + side * (20 + 105 * k), floor - 4 - rnd(i, 22) * 44 * k, 6 + 20 * k * rnd(i, 23));
        c.fillStyle = `rgba(92,100,88,${0.22 * (1 - settle)})`;
        c.fill();
      }
    }
    // Kuplat uppoamisesta ja noususta
    const bubbles = (from: number, to: number, n: number, seed: number, spread: number) => {
      for (let i = 0; i < n; i++) {
        const born = lerp(from, to, i / n), age = t - born, life = 0.9 + rnd(i, seed) * 0.8;
        if (age < 0 || age > life) continue;
        const p = ballAt(born), x = p.x + (rnd(i, seed + 1) - 0.5) * spread + Math.sin(age * 7 + i) * 5, y = p.y - age * (70 + rnd(i, seed + 2) * 80);
        if (y < surface + 4) continue;
        circle(x, y, 1.6 + rnd(i, seed + 3) * 5);
        c.strokeStyle = `rgba(230,244,245,${0.7 * (1 - age / life)})`; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = `rgba(230,244,245,${0.13 * (1 - age / life)})`; c.fill();
      }
    };
    bubbles(1.02, 3.2, 40, 31, 34);
    bubbles(5.1, 6.4, 46, 41, 150);

    // Roiskeet: osuma veteen ja nousu pinnan läpi
    const splash = (t0: number, y0: number, n: number, power: number, spread: number, seed: number, col: string) => {
      for (let i = 0; i < n; i++) {
        const age = t - t0 - rnd(i, seed) * 0.08; if (age < 0 || age > 1.5) continue;
        const a = (rnd(i, seed + 1) - 0.5) * spread, v = power * (0.45 + rnd(i, seed + 2) * 0.75);
        const x = CX + Math.sin(a) * v * age * 0.9 + a * 14, y = y0 - Math.cos(a) * v * age + 640 * age * age;
        if (y > Math.max(y0, surface) + 6) continue;
        circle(x, y, (1.8 + rnd(i, seed + 3) * 5.6) * (1 - age * 0.45));
        c.fillStyle = col; c.fill();
      }
    };
    splash(1, 212, 70, 520, 1.15, 51, "rgba(51,71,75,.9)");
    splash(1.02, 212, 46, 330, 2.3, 55, "rgba(120,142,146,.85)");
    // Pisarat valuvat pallosta, kun se nousee vedestä
    for (let i = 0; i < 34; i++) {
      const born = 6.05 + rnd(i, 61) * 1.0, age = t - born; if (age < 0 || age > 0.8) continue;
      const p = ballAt(born), a = (rnd(i, 62) - 0.5) * 2.2, x = p.x + Math.sin(a) * p.r * 0.96, y = p.y + Math.cos(a) * p.r * 0.96 + 620 * age * age;
      if (y > surface) continue;
      c.fillStyle = `rgba(52,70,74,${0.75 * (1 - age / 0.8)})`;
      c.beginPath(); c.ellipse(x, y, 2 + rnd(i, 63) * 2.6, 4 + rnd(i, 64) * 6, 0, 0, Math.PI * 2); c.fill();
    }
  };

  /** Pesu: vaahto kulkee pallon yli ja vie lian mennessään. */
  const foam = (t: number, b: Ball) => {
    const k = b.wash, edge = b.x + (-1.35 + k * 2.75) * b.r;
    for (let i = 0; i < 120; i++) {
      const lane = (rnd(i, 71) * 2 - 1) * 1.12, reach = Math.sqrt(Math.max(0, 1.3 - lane * lane));
      const x = edge + (rnd(i, 72) - 0.62) * 96 + Math.sin(t * 5 + i) * 4;
      if (Math.abs(x - b.x) > reach * b.r + 24) continue;
      const y = b.y + lane * b.r + Math.sin(t * 4 + i * 2) * 5, r = (5 + Math.pow(rnd(i, 73), 2) * 25) * Math.sin(clamp(seg(t, 7.1, 7.5)) * Math.PI / 2) * (1 - seg(t, 9.1, 9.5));
      if (r < 0.5) continue;
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,.98)"); g.addColorStop(0.72, "rgba(247,250,250,.90)"); g.addColorStop(1, "rgba(176,192,194,.80)");
      circle(x, y, r); c.fillStyle = g; c.fill();
    }
    // Irtoavat kuplat
    for (let i = 0; i < 26; i++) {
      const born = 7.4 + rnd(i, 81) * 1.9, age = t - born, life = 1.1 + rnd(i, 82); if (age < 0 || age > life) continue;
      const p = ballAt(born), x = p.x + (-1.2 + p.wash * 2.5) * p.r + Math.sin(age * 3 + i) * 12, y = p.y - (rnd(i, 83) - 0.2) * p.r - age * (46 + rnd(i, 84) * 60), r = 4 + rnd(i, 85) * 11;
      const a = 1 - age / life;
      circle(x, y, r); c.strokeStyle = `rgba(92,112,116,${0.55 * a})`; c.lineWidth = 1.4; c.stroke();
      circle(x - r * 0.35, y - r * 0.35, r * 0.2); c.fillStyle = `rgba(255,255,255,${a})`; c.fill();
    }
  };

  const sparkle = (x: number, y: number, k: number, s: number) => {
    const r = Math.sin(k * Math.PI) * s; if (r <= 0.2) return;
    c.save(); c.translate(x, y); c.rotate(k * 0.7); c.fillStyle = INK; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.2 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.fill(); c.restore();
  };

  /** Vaalea studio, jossa pallo pestään ja tarkastetaan. */
  const studio = (t: number, b: Ball) => {
    c.save();
    c.globalAlpha = seg(t, 6.9, 7.9) * (1 - seg(t, 15, 15.7));
    const k = seg(b.r, 60, 142);
    const g = c.createRadialGradient(b.x, 424, 4, b.x, 424, 130);
    g.addColorStop(0, "rgba(10,10,10,.26)"); g.addColorStop(1, "rgba(10,10,10,0)");
    c.translate(0, 424 * 0.88); c.scale(1, 0.12); c.fillStyle = g; c.fillRect(b.x - 140, 280, 280, 290 * k);
    c.restore();
  };

  const inspect = (t: number, b: Ball) => {
    const leave = 1 - seg(t, 14.6, 15);
    // Suurennuslasi kulkee pallon yli ja suurentaa sen oikeasti
    const inn = out(seg(t, 10.1, 10.9)), away = inOut(seg(t, 12.7, 13.3)), sweep = seg(t, 10.7, 12.8);
    if (inn > 0 && away < 1) {
      const lx = lerp(760, 470, inn) - smooth(sweep) * 142 + away * 420, ly = lerp(420, 196, inn) + Math.sin(smooth(sweep) * Math.PI) * 78 + away * 170, lr = 66;
      c.save();
      c.shadowColor = "rgba(10,10,10,.28)"; c.shadowBlur = 26 * scale; c.shadowOffsetY = 12 * scale;
      c.strokeStyle = INK; c.lineCap = "round"; c.lineWidth = 17;
      c.beginPath(); c.moveTo(lx + lr * 0.76, ly + lr * 0.76); c.lineTo(lx + lr * 1.92, ly + lr * 1.92); c.stroke();
      circle(lx, ly, lr); c.fillStyle = "#fff"; c.fill();
      c.restore();
      c.save();
      circle(lx, ly, lr); c.clip();
      c.fillStyle = "#f4f4f2"; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      const z = 1.62;
      paintBall({ ...b, x: lx + (b.x - lx) * z, y: ly + (b.y - ly) * z }, t, -9, z);
      const g = c.createLinearGradient(lx - lr, ly - lr, lx + lr, ly + lr);
      g.addColorStop(0, "rgba(255,255,255,.42)"); g.addColorStop(0.35, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      c.restore();
      circle(lx, ly, lr); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    }
    // Kolme kuittausta
    const chips: [string, number, number][] = [["Pesty", 0, 11.1], ["Lajiteltu", 1, 11.8], ["Tarkastettu", 2, 12.5]];
    const font = `600 21px ${sans}`;
    c.font = font;
    const ws = chips.map(([s]) => c.measureText(s).width + 44 * 0.95 + 44 * 0.62), gap = 10;
    let x = CX - (ws.reduce((a, w) => a + w, 0) + gap * 2) / 2;
    chips.forEach(([s, i, at]) => {
      const k = seg(t, at, at + 0.45);
      if (k > 0) {
        c.save(); c.globalAlpha = clamp(k * 2) * leave; c.translate(0, (1 - back(k)) * 22);
        pill(x + ws[i] / 2, 508, 44, s, font, { bg: "#ffffff", fg: INK, check: seg(t, at + 0.2, at + 0.6), line: "#d9d9d6" });
        c.restore();
      }
      x += ws[i] + gap;
    });
    // Laatuleima, sama merkki kuin tuotekorteissa
    const s = seg(t, 13.35, 13.62);
    if (s > 0) {
      c.save(); c.globalAlpha = clamp(s * 2.5) * leave;
      c.translate(306, 146); c.rotate(-0.07); const z = lerp(1.9, 1, out(s)) * (1 + 0.05 * Math.sin(seg(t, 13.62, 13.9) * Math.PI)); c.scale(z, z);
      pill(0, 0, 54, "Laatu - 5A/4A", `600 26px ${sans}`, { bg: INK, fg: "#ffffff" });
      c.restore();
    }
  };

  /** Kenttä: tii, lento ja kuppi. */
  const course = (t: number, b: Ball) => {
    const k = out(seg(t, 15.1, 16.3)), lift = (1 - k) * 330;
    c.save();
    c.translate(0, lift);
    c.globalAlpha = k;
    c.globalAlpha = 1;
    hill(368 + lift * 0.1, 20, 0.0085, 0.9, "#dededa");
    hill(404 + lift * 0.3, 13, 0.0105, 3.3, "#d0d0cb");
    // Viheriö ja väylä
    hill(456, 6, 0.0072, 1.2, vertical(440, 600, [[0, "#bdbdb8"], [1, "#a3a39d"]]));
    c.fillStyle = "#cfcfca"; c.beginPath(); c.ellipse(560, 458, 118, 17, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e3e3df"; c.beginPath(); c.ellipse(558, 455, 104, 12.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#cbcbc6"; c.beginPath(); c.ellipse(TEE.x, 474, 70, 11, 0, 0, Math.PI * 2); c.fill();
    // Kuppi ja lippu
    c.fillStyle = INK; c.beginPath(); c.ellipse(CUP.x, CUP.y + 4, 13, 4.6, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#3a3a38"; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(CUP.x, CUP.y + 3); c.lineTo(CUP.x, CUP.y - 134); c.stroke();
    const cheer = 1 + 2.2 * Math.exp(-Math.pow((t - DROP - 0.35) / 0.4, 2));
    c.fillStyle = "#c92a22"; c.beginPath(); c.moveTo(CUP.x + 1, CUP.y - 134);
    for (let i = 0; i <= 10; i++) c.lineTo(CUP.x + 1 + i * 5.4, CUP.y - 134 + i * 1.6 + Math.sin(t * 5 - i * 0.55) * i * 0.34 * cheer);
    for (let i = 10; i >= 0; i--) c.lineTo(CUP.x + 1 + i * 5.4, CUP.y - 98 - i * 1.6 + Math.sin(t * 5 - i * 0.55) * i * 0.34 * cheer);
    c.fill();
    // Tii
    c.strokeStyle = "#ffffff"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(TEE.x, 476); c.lineTo(TEE.x, TEE.y - 7); c.stroke();
    c.lineWidth = 3.6; c.beginPath(); c.moveTo(TEE.x - 8, TEE.y - 8); c.quadraticCurveTo(TEE.x, TEE.y - 3, TEE.x + 8, TEE.y - 8); c.stroke();
    c.restore();

    // Mailan pyyhkäisy
    const swing = seg(t, HIT - 0.19, HIT + 0.21);
    if (swing > 0 && swing < 1) {
      for (let i = 0; i < 16; i++) {
        const a = lerp(2.75, 0.55, clamp(swing * 1.25 - i * 0.018)), R = 128;
        circle(TEE.x - 4 + Math.cos(a) * R, TEE.y - 28 - R + 8 + Math.sin(a) * R, 11 - i * 0.55);
        c.fillStyle = `rgba(10,10,10,${0.5 * (1 - i / 16) * Math.sin(swing * Math.PI)})`; c.fill();
      }
    }
    // Lentorata
    if (t > HIT) {
      const end = Math.min(t, LAND), fade = 1 - seg(t, LAND + 0.4, LAND + 1.4);
      c.lineCap = "butt";
      for (let s = HIT; s < end - 0.001; s += 0.03) {
        const p = ballAt(s), q = ballAt(Math.min(end, s + 0.032));
        c.strokeStyle = `rgba(10,10,10,${0.42 * fade * (0.25 + 0.75 * seg(s, HIT, end))})`; c.lineWidth = lerp(5, 2, seg(s, HIT, LAND));
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
      }
    }
    if (b.visible) {
      if (t >= LAND) { c.fillStyle = "rgba(10,10,10,.20)"; c.beginPath(); c.ellipse(b.x + 2, CUP.y + 2, 9, 2.6, 0, 0, Math.PI * 2); c.fill(); }
      c.save();
      if (t > DROP) { c.beginPath(); c.rect(0, 0, W, CUP.y + 5); c.clip(); }
      paintBall(b, t, -9);
      c.restore();
    }
    // Hinta: ensin tiillä, lopuksi isona
    if (price) {
      const p = seg(t, 16.35, 16.8), gone = 1 - seg(t, HIT, HIT + 0.3);
      if (p > 0 && gone > 0) {
        c.save(); c.globalAlpha = clamp(p * 2) * gone; c.translate(TEE.x + 26, TEE.y - 96 + (1 - back(p)) * 24);
        pill(0, 0, 44, "Laatu - 5A/4A", `600 21px ${sans}`, { bg: INK, fg: "#ffffff" });
        c.restore();
      }
    }
    const e = out(seg(t, DROP + 0.25, DROP + 0.95));
    if (e > 0) {
      c.save(); c.globalAlpha = e; c.translate(0, (1 - e) * 18); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = INK;
      if (price) {
        const unit = "/pallo", small = `600 26px ${sans}`, big = `400 108px ${serif}`;
        c.font = small; const uw = c.measureText(unit).width;
        c.font = big; const pw = c.measureText(price).width, x = 390 - (pw + 8 + uw) / 2;
        c.textAlign = "left";
        c.fillText(price, x, 246);
        c.font = small; c.fillText(unit, x + pw + 8, 246);
        c.font = `600 22px ${sans}`; c.fillText("Laatu 5A/4A alkaen", x + 3, 148);
      } else {
        c.font = `400 78px ${serif}`; c.fillText("Uusi kierros", 372, 226);
      }
      c.restore();
    }
  };

  const draw = (time: number) => {
    // Puhelin voi vapauttaa grafiikkamuistin taustalla ollessa. Silloin pallo luodaan uudelleen.
    if (gl?.lost()) gl = createBall(maxRadius());
    const t = clamp(time, 0, DURATION - 0.001);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(scale, 0, 0, scale, ox, oy);
    const b = ballAt(t);
    if (t < 7.9) pond(t, b);
    else { c.fillStyle = vertical(0, 260, [[0, "#f1f1ef"], [1, "#e7e7e4"]]); c.fillRect(0, 0, W, H); }
    if (t >= 6.9 && t < 15.7) studio(t, b);
    if (t >= 7.9 && t < 15) paintBall(b, t, -9);
    if (t >= 7.1 && t < 11.5) foam(t, b);
    if (t > 9.2 && t < 10.6) { sparkle(b.x + 118, b.y - 118, seg(t, 9.3, 10.0), 25); sparkle(b.x - 142, b.y - 58, seg(t, 9.55, 10.2), 16); sparkle(b.x + 148, b.y + 30, seg(t, 9.75, 10.5), 13); }
    if (t >= 10 && t < 15.3) inspect(t, b);
    if (t >= 15) course(t, b);
    // Pehmeä paluu alkuun
    const veil = Math.max(1 - seg(t, 0, 0.35), seg(t, DURATION - 0.45, DURATION));
    if (veil > 0) { c.fillStyle = `rgba(245,245,244,${veil})`; c.fillRect(0, 0, W, H); }
  };

  return {
    resize(w, h, dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scale = Math.max(canvas.width / W, canvas.height / H);
      ox = (canvas.width - W * scale) / 2;
      oy = (canvas.height - H * scale) / 2;
      gl?.dispose();
      gl = createBall(maxRadius());
    },
    draw,
    dispose() { gl?.dispose(); gl = null; },
  };
}
