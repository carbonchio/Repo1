// Dipinge il paesaggio dello stile anime e lo salva in public/anime. Si rilancia solo per cambiare il quadro:
//   node scripts/paint-anime.mjs   (serve Google Chrome)
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

/* Tutto ciò che sta in questa funzione gira nel browser, su un canvas. */
function studio() {
  // Ogni forma nasce da centinaia di pennellate, sempre uguali a parità di seme.
  let s = 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const R = (a, b) => a + (b - a) * rnd();
  const mix = (a, b, k) => {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [x, y] = [p(a), p(b)];
    return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(" ")})`;
  };
  const make = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const dab = (x, px, py, r, color, a = 1, sq = 1) => {
    x.globalAlpha = a;
    x.fillStyle = color;
    x.beginPath();
    x.ellipse(px, py, r, r * sq, R(-0.5, 0.5), 0, 7);
    x.fill();
    x.globalAlpha = 1;
  };

  /** Cumulo: tante palle d'ovatta, illuminate tutte insieme dall'alto a sinistra. */
  function cumulus(x, cx, base, w, h) {
    const heads = [];
    const n = Math.max(4, Math.round((w / h) * 3));
    for (let i = 0; i < n; i++) {
      const u = ((i + R(0.1, 0.9)) / n) * 2 - 1;
      heads.push([u, Math.pow(1 - u * u, 0.75) * R(0.55, 1)]);
    }
    const puffs = [];
    for (const [u, top] of heads) {
      const r0 = h * (0.16 + 0.2 * top);
      for (let v = 0; v <= top; v += 0.09)
        for (let k = 0; k < 3; k++)
          puffs.push([
            cx + (u * w) / 2 + R(-1, 1) * r0 * (1.25 - v * 0.6),
            base - v * h + r0 * 0.7,
            r0 * R(0.5, 0.95) * (1 - v * 0.25),
            v,
          ]);
    }
    puffs.sort((p, q) => q[3] - p[3]);
    for (const [px, py, r, v] of puffs) {
      // La luce dipende dalla posizione nella nuvola, non solo nella palla
      const side = (px - cx) / w;
      const light = Math.min(1, Math.max(0, 0.12 + v * 0.78 - side * 0.5 + R(-0.16, 0.16)));
      const top = mix("#c3d8e6", "#fffef6", Math.min(1, light * 1.15)),
        low = mix("#9fbfd8", "#e6eff0", light);
      const g = x.createLinearGradient(px - r * 0.5, py - r, px + r * 0.35, py + r * 0.8);
      g.addColorStop(0, top);
      g.addColorStop(0.45, top);
      g.addColorStop(1, low);
      for (let k = 0; k < 16; k++) {
        const a = R(-3.4, 0.4);
        dab(x, px + Math.cos(a) * r * 0.85, py + Math.sin(a) * r * 0.85, r * R(0.14, 0.32), top);
      }
      x.fillStyle = g;
      x.beginPath();
      x.arc(px, py, r, 0, 7);
      x.fill();
      // Pennellate morbide che rompono la palla
      for (let k = 0; k < 9; k++) {
        const a = R(0, 6.3),
          d = r * R(0.2, 0.95);
        dab(
          x,
          px + Math.cos(a) * d,
          py + Math.sin(a) * d * 0.9,
          r * R(0.12, 0.34),
          Math.sin(a) < 0.1 ? top : low,
          0.3,
          0.55,
        );
      }
    }
    x.save();
    x.globalCompositeOperation = "destination-out";
    const f = x.createLinearGradient(0, base - h * 0.05, 0, base + h * 0.3);
    f.addColorStop(0, "transparent");
    f.addColorStop(1, "#000");
    x.fillStyle = f;
    x.fillRect(cx - w, base - h * 0.05, w * 2, h * 1.2);
    x.restore();
  }
  function clouds() {
    const c = make(2400, 900),
      x = c.getContext("2d");
    for (const [cx, base, w, h] of [
      [1450, 470, 460, 90],
      [330, 400, 400, 80],
      [2120, 330, 330, 66],
      [880, 300, 280, 50],
      [1880, 800, 900, 520],
      [420, 820, 1000, 430],
      [1160, 850, 620, 240],
    ])
      cumulus(x, cx, base, w, h);
    return c;
  }
  /** Chioma: un ciuffo in ombra, con foglie sempre più chiare e rade verso la luce. */
  function foliage(x, cx, cy, r, [dark, mid, light], size) {
    for (let i = 0; i < 46; i++) {
      const a = R(0, 6.3),
        d = Math.sqrt(rnd());
      dab(x, cx + r * Math.cos(a) * d, cy + r * 0.8 * Math.sin(a) * d, size * R(0.9, 1.6), dark, 1, 0.8);
    }
    for (let i = 0; i < 60; i++) {
      const a = R(0, 6.3),
        d = Math.sqrt(rnd()) * 0.95;
      const [ux, uy] = [Math.cos(a) * d, Math.sin(a) * d];
      if (ux * 0.5 + uy > R(-0.2, 0.7)) continue;
      dab(x, cx + r * ux, cy + r * 0.8 * uy, size * R(0.5, 1), mid, 0.9, 0.7);
    }
    for (let i = 0; i < 60; i++) {
      const a = R(0, 6.3),
        d = Math.sqrt(rnd()) * 0.98;
      const [ux, uy] = [Math.cos(a) * d, Math.sin(a) * d];
      if (ux * 0.6 + uy > R(-1.1, -0.25)) continue;
      dab(x, cx + r * ux, cy + r * 0.8 * uy, size * R(0.3, 0.65), light, 0.95, 0.65);
    }
  }
  function tree(x, px, py, h, tone = 0) {
    x.strokeStyle = "#5d4430";
    x.lineCap = "round";
    x.lineWidth = h * 0.07;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + h * 0.03, py - h * 0.3, px - h * 0.02, py - h * 0.55);
    x.stroke();
    const [d, m, l] = [
      ["#2c5a35", "#4a8440", "#8dbb56"],
      ["#2a5447", "#437a55", "#7fae68"],
      ["#3c6a30", "#64973d", "#b3cf62"],
    ][tone];
    const clumps = [];
    const slim = tone === 1;
    for (let i = 0; i < 15; i++) {
      const a = R(0, 6.3),
        d = Math.sqrt(rnd());
      clumps.push([
        Math.cos(a) * d * (slim ? 0.15 : 0.33),
        (slim ? -0.62 : -0.66) + Math.sin(a) * d * (slim ? 0.36 : 0.22),
      ]);
    }
    clumps.sort((p, q) => q[1] - p[1] + (p[0] - q[0]) * 0.3);
    for (const [ox, oy] of clumps) foliage(x, px + ox * h, py + oy * h, h * R(0.1, 0.16), [d, m, l], h * 0.035);
  }
  function cottage(x, px, py, k) {
    x.save();
    x.translate(px, py);
    x.scale(k, k);
    x.lineJoin = "round";
    const poly = (c, ...p) => {
      x.fillStyle = c;
      x.beginPath();
      p.forEach(([a, b]) => x.lineTo(a, b));
      x.closePath();
      x.fill();
    };
    poly("#efe3c4", [0, 0], [0, -70], [120, -70], [120, 0]);
    poly("#cdbb98", [120, 0], [120, -70], [150, -112], [180, -70], [180, 0]);
    poly("#b94a34", [-14, -66], [22, -122], [150, -122], [122, -66]);
    poly("#8f3527", [122, -66], [150, -122], [192, -66], [180, -62], [150, -104], [128, -62]);
    for (let i = 0; i < 90; i++) {
      const v = rnd(),
        u = rnd();
      dab(
        x,
        -8 + v * 34 + u * (124 - v * 2),
        -70 - v * 48,
        R(3, 6),
        ["#cc6246", "#a73f2c", "#d97a55"][i % 3],
        0.6,
        0.45,
      );
    }
    poly("#d8cbb0", [92, -118], [92, -150], [110, -150], [110, -118]);
    poly("#8f3527", [88, -148], [88, -156], [114, -156], [114, -148]);
    for (const wx of [18, 80]) {
      poly("#6b4a30", [wx - 3, -52], [wx + 25, -52], [wx + 25, -22], [wx - 3, -22]);
      poly("#7fb3c4", [wx, -49], [wx + 22, -49], [wx + 22, -25], [wx, -25]);
      poly("#f3ead0", [wx + 10, -49], [wx + 12, -49], [wx + 12, -25], [wx + 10, -25]);
    }
    poly("#5f7f52", [50, 0], [50, -44], [70, -44], [70, 0]);
    for (let i = 0; i < 60; i++)
      dab(x, R(-14, 190), R(-8, 4), R(3, 8), ["#4a8440", "#6fa148", "#8dbb56"][i % 3], 0.9, 0.7);
    for (let i = 0; i < 16; i++) dab(x, R(0, 48), R(-14, 0), 2.6, ["#e8554a", "#fff6e0", "#f4c542"][i % 3]);
    x.restore();
  }
  const ridge = (x, W, H, y, amp, f, color, seed) => {
    x.fillStyle = color;
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= W; i += 6) x.lineTo(i, ridgeY(i, y, amp, f, seed));
    x.lineTo(W, H);
    x.fill();
  };
  const ridgeY = (i, y, amp, f, seed) =>
    y -
    amp *
      (Math.sin(i * f + seed) * 0.55 +
        Math.sin(i * f * 2.3 + seed * 2) * 0.28 +
        Math.sin(i * f * 5.1 + seed * 3) * 0.08);
  /** Fili d'erba, più lunghi verso chi guarda. */
  function grass(x, x0, x1, yOf, depth, colors, n, len, wrap = 0) {
    for (let i = 0; i < n; i++) {
      const v = i / n,
        px = R(x0, x1),
        py = yOf(px) + v * depth,
        l = len * (0.4 + v) * R(0.6, 1.2),
        lean = R(-0.1, 0.55) * l;
      x.strokeStyle = colors[Math.floor(rnd() * colors.length)];
      x.lineWidth = 1 + v * 2.2;
      x.globalAlpha = R(0.45, 0.95);
      x.lineCap = "round";
      for (const o of wrap ? [0, -wrap, wrap] : [0]) {
        x.beginPath();
        x.moveTo(px + o, py);
        x.quadraticCurveTo(px + o + lean * 0.2, py - l * 0.6, px + o + lean, py - l);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
  }
  function hills() {
    const [W, H] = [2600, 640],
      c = make(W, H),
      x = c.getContext("2d");
    ridge(x, W, H, 250, 120, 0.0031, "#8fb7cf", 1);
    ridge(x, W, H, 300, 80, 0.0048, "#7ba9bd", 4);
    for (let i = 0; i < 900; i++) {
      const px = R(0, W);
      dab(x, px, ridgeY(px, 300, 80, 0.0048, 4) + R(8, 120), R(8, 26), i % 2 ? "#86b3c0" : "#6f9fb2", 0.25, 0.4);
    }
    ridge(x, W, H, 370, 45, 0.004, "#6fa27f", 2);
    for (let i = 0; i < 1500; i++) {
      const px = R(0, W),
        t = rnd();
      dab(
        x,
        px,
        ridgeY(px, 370, 45, 0.004, 2) + t * 90 - 4,
        R(7, 17),
        ["#5b9070", "#7db086", "#4d8265", "#94c08a"][i % 4],
        0.8,
        0.7,
      );
    }
    // Colline a campi
    const mid = (i) => ridgeY(i, 450, 42, 0.0036, 5);
    ridge(x, W, H, 450, 42, 0.0036, "#8cc063", 5);
    for (let i = 0; i < 2600; i++) {
      const px = R(0, W),
        v = rnd();
      dab(
        x,
        px,
        mid(px) + 6 + v * 190,
        R(8, 34),
        ["#9dcb68", "#7fb558", "#b5d873", "#76ab54", "#c9dd80"][i % 5],
        0.3,
        0.25,
      );
    }
    for (let i = 0; i < 46; i++) {
      const px = R(0, W);
      tree(x, px, mid(px) + R(4, 26), R(46, 92), i % 3);
    }
    cottage(x, 640, mid(700) + 30, 0.9);
    cottage(x, 1720, mid(1800) + 26, 0.72);
    cottage(x, 1880, mid(1960) + 40, 0.85);
    // Sentiero
    x.strokeStyle = "#e6d3a0";
    x.lineCap = "round";
    for (let i = 0; i <= 60; i++) {
      const v = i / 60;
      x.lineWidth = 8 + v * 40;
      x.beginPath();
      const px = 760 + Math.sin(v * 5) * 130 + v * 60;
      x.moveTo(px, mid(740) + 38 + v * 190);
      x.lineTo(px + 6, mid(740) + 40 + v * 190);
      x.stroke();
    }
    grass(x, 0, W, (i) => mid(i) + 40, 160, ["#6fa548", "#8fc45c", "#b9d970", "#5b9341", "#d3e58c"], 9000, 14);
    for (const [px, h, t] of [
      [90, 230, 0],
      [980, 190, 2],
      [1420, 260, 0],
      [2250, 250, 1],
      [2470, 180, 2],
      [1130, 130, 1],
    ])
      tree(x, px, mid(px) + 78, h, t);
    for (let i = 0; i < 700; i++) {
      const px = R(0, W);
      dab(x, px, mid(px) + R(60, 190), R(1.6, 4), ["#fffbe8", "#f7d14f", "#e9695c", "#fffbe8"][i % 4], 0.95);
    }
    return c;
  }
  /** Striscia di prato in primo piano, che si ripete in orizzontale. */
  function meadow() {
    const [W, H] = [1200, 420],
      c = make(W, H),
      x = c.getContext("2d");
    const g = x.createLinearGradient(0, 40, 0, H);
    g.addColorStop(0, "#8cc35a");
    g.addColorStop(0.4, "#63a046");
    g.addColorStop(1, "#33693a");
    x.fillStyle = g;
    x.fillRect(0, 44, W, H);
    for (let i = 0; i < 900; i++) {
      const [px, py, r] = [R(0, W), R(60, H), R(20, 70)];
      const col = ["#a5d066", "#4f8c3e", "#79b34f", "#3f7a3c"][i % 4];
      for (const o of [0, -W, W]) {
        x.globalAlpha = 0.16;
        x.fillStyle = col;
        x.beginPath();
        x.ellipse(px + o, py, r, r * 0.28, 0, 0, 7);
        x.fill();
      }
    }
    x.globalAlpha = 1;
    grass(x, 0, W, () => 48, H - 60, ["#7fb84e", "#9fd062", "#c3e07b", "#4f8c3e", "#5f9d45", "#3f7a3c"], 9000, 40, W);
    for (let i = 0; i < 150; i++) {
      const [px, v] = [R(20, W - 20), rnd()],
        py = 60 + v * (H - 110),
        r = 2.5 + v * 5,
        col = ["#fffdf0", "#f6c945", "#ea6a5a", "#fffdf0", "#b9a2e0"][i % 5];
      x.strokeStyle = "#4f8c3e";
      x.lineWidth = 1 + v * 1.5;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + 2, py + r * 4);
      x.stroke();
      for (let k = 0; k < 6; k++)
        dab(x, px + Math.cos(k * 1.05) * r * 0.8, py + Math.sin(k * 1.05) * r * 0.6, r * 0.52, col);
      dab(x, px, py, r * 0.38, "#e8a92e");
    }
    return c;
  }
  return { clouds, hills, meadow };
}

const out = new URL("../public/anime/", import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
for (const [name, quality] of [
  ["clouds", 0.84],
  ["hills", 0.84],
  ["meadow", 0.78],
]) {
  const url = await page.evaluate(`(${studio})()["${name}"]().toDataURL("image/webp", ${quality})`);
  await writeFile(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
