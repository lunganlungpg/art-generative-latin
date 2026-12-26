// Pictures as SVG text. Every picture contains the numbers it was made from.
import { colours, PALETTES } from "./colour.js";
import { areOrthogonal, isHadamard, isLatin, isSteiner } from "./designs.js";

const f = (x) => String(+x.toFixed(2));
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Small repeatable random numbers. */
export function random(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled(n, u) {
  const a = range(n);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(u() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Same design, other picture: rows, columns and the symbols of every square in random order. */
export function shuffleSquares(squares, seed) {
  const n = squares[0].length;
  const u = random(seed);
  const [r, c] = [shuffled(n, u), shuffled(n, u)];
  return squares.map((L) => {
    const s = shuffled(n, u);
    return range(n).map((i) => range(n).map((j) => s[L[r[i]][c[j]]]));
  });
}

// Thirteen shapes in a circle of radius 1. None looks the same after a turn, so the turn is visible.
export const SHAPES = [
  ["half moon", "M-1 0A1 1 0 0 1 1 0Z"],
  ["drop", "M0 -1C.75 -.2 .7 .95 0 .95S-.75 -.2 0 -1Z"],
  ["wedge", "M0 .9L-.55 -.75A.95 .95 0 0 1 .55 -.75Z"],
  ["arrow", "M0 -.95L.8 .1H.3V.9H-.3V.1H-.8Z"],
  ["crescent", "M-.8 -.55A.97 .97 0 1 0 .8 -.55A.85 .85 0 0 1 -.8 -.55Z"],
  ["quarter", "M-.7 .7V-.7A1.4 1.4 0 0 1 .7 .7Z"],
  ["chevron", "M-.85 .1L0 -.8L.85 .1V.8L0 -.1L-.85 .8Z"],
  ["house", "M-.65 .8V-.1L0 -.9L.65 -.1V.8Z"],
  ["step", "M-.8 .8V-.8H-.25V-.25H.3V.3H.8V.8Z"],
  ["leaf", "M-.75 .75C-.9 -.4 -.2 -.95 .8 -.8C.95 .2 .4 .9 -.75 .75Z"],
  ["bridge", "M-.9 .7V-.1A.9 .8 0 0 1 .9 -.1V.7H.4V0A.4 .45 0 0 0 -.4 0V.7Z"],
  ["comb", "M-.8 -.8H.8V.8H.45V-.15H.18V.8H-.18V-.15H-.45V.8H-.8Z"],
  ["shield", "M-.75 -.8H.75V0C.75 .6 .3 .85 0 .95C-.3 .85 -.75 .6 -.75 0Z"],
];

/** Same matrix up to order and signs of rows and columns. */
export function shuffleHadamard(H, seed) {
  const u = random(seed);
  const n = H.length;
  const [r, c] = [shuffled(n, u), shuffled(n, u)];
  const [a, b] = [
    range(n).map(() => (u() < 0.5 ? 1 : -1)),
    range(n).map(() => (u() < 0.5 ? 1 : -1)),
  ];
  return range(n).map((i) => range(n).map((j) => a[i] * b[j] * H[r[i]][c[j]]));
}

/** Same triple system with renamed points. */
export function shuffleTriples(triples, v, seed) {
  const s = shuffled(v, random(seed));
  return triples.map((t) => t.map((x) => s[x]));
}

export const LAYERS = ["colour", "shape", "turn", "ground"];

const wrap = (w, h, title, data, body, paper, more = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg"${more} viewBox="0 0 ${f(w)} ${f(h)}" role="img" aria-label="${title}"><title>${title}</title><metadata>${JSON.stringify(data)}</metadata>${paper ? `<rect width="${f(w)}" height="${f(h)}" fill="${paper}"/>` : ""}${body}</svg>\n`;

/**
 * A quilt of n x n tiles. The first square chooses the colour, the second the shape, the third the
 * turn and the fourth the shade of the ground. Fewer squares use fewer layers.
 * style: 'quilt' (filled) or 'plotter' (outlines only). For a plotter all lines of one pen are
 * together in one layer (Inkscape reads the names), so every pen is changed only once.
 */
export function quilt(squares, { palette = "meadow", style = "quilt", margin = 0.6 } = {}) {
  const n = squares[0].length;
  const [A, B, C, D] = squares;
  if (n > SHAPES.length) throw new Error(`a quilt has at most ${SHAPES.length} different shapes`);
  const line = style === "plotter";
  const { paper, ink } = line ? { paper: null, ink: "#222222" } : PALETTES[palette];
  const col = colours(palette, n);
  const s = 40;
  let body = "";
  const pens = new Map([[ink, ""], ...col.map((c) => [c, ""])]);
  const draw = (pen, path) => pens.set(pen, pens.get(pen) + path);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const [x, y] = [(j + margin) * s, (i + margin) * s];
      const c = col[A[i][j]];
      const turn = C ? (360 * C[i][j]) / n : 0;
      const shade = D ? D[i][j] / (n - 1) : 0;
      if (line) {
        const gaps = D ? D[i][j] : 0;
        for (let k = 0; k < gaps; k++) {
          const p = (s * (k + 1)) / (gaps + 1);
          draw(ink, `<path d="M${f(x + 1.5)} ${f(y + p)}h2.6"/>`);
        }
        draw(ink, `<rect x="${f(x + 1)}" y="${f(y + 1)}" width="${s - 2}" height="${s - 2}"/>`);
      } else {
        body += `<rect x="${f(x + 0.6)}" y="${f(y + 0.6)}" width="${s - 1.2}" height="${s - 1.2}" rx="2" fill="${ink}" fill-opacity="${f(0.04 + 0.5 * shade)}"/>`;
      }
      const paint = line ? 'stroke-width=".06"' : `fill="${c}"`;
      const tile = `<path transform="translate(${f(x + s / 2)} ${f(y + s / 2)}) rotate(${f(turn)}) scale(${f(s * 0.36)})" d="${SHAPES[B ? B[i][j] : 0][1]}" ${paint}/>`;
      if (line) draw(c, tile);
      else body += tile;
    }
  if (line)
    body = [...pens]
      .map(
        ([c, d], k) =>
          `<g inkscape:groupmode="layer" inkscape:label="${k + 1} ${k ? "pen" : "frame"} ${c}" fill="none" stroke="${c}" stroke-width=".4">${d}</g>`,
      )
      .join("");
  const size = (n + 2 * margin) * s;
  const data = { design: "orthogonal Latin squares", order: n, squares: squares.slice(0, 4) };
  const more = line ? ' xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"' : "";
  return wrap(size, size, `Quilt of order ${n}`, data, body, paper, more);
}

/** The same picture with a size on paper: width in millimetres, for printers, plotters and lasers. */
export function onPaper(svg, mm) {
  if (!(mm > 0)) throw new Error("the width must be a number of millimetres above 0");
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  return svg.replace("<svg ", `<svg width="${f(mm)}mm" height="${f((mm * h) / w)}mm" `);
}

/** A weaving: warp threads go over or under the weft where the Hadamard matrix is +1 or -1. */
export function weaving(H, { palette = "meadow" } = {}) {
  const n = H.length;
  const { paper, ink } = PALETTES[palette];
  const col = colours(palette, n);
  const s = 20;
  const m = 12;
  const w = s * 0.82;
  let body = `<g fill="${ink}" fill-opacity=".85">`;
  for (let i = 0; i < n; i++)
    body += `<rect x="${m - 6}" y="${f(m + i * s + (s - w) / 2)}" width="${n * s + 12}" height="${f(w)}" rx="2"/>`;
  body += "</g>";
  for (let j = 0; j < n; j++) {
    let start = -1;
    for (let i = 0; i <= n; i++) {
      const up = i < n && H[i][j] === 1;
      if (up && start < 0) start = i;
      if (!up && start >= 0) {
        const y = m + start * s + (start ? (s - w) / 4 : -6);
        const end = m + i * s - (i < n ? (s - w) / 4 : -6);
        body += `<rect x="${f(m + j * s + (s - w) / 2)}" y="${f(y)}" width="${f(w)}" height="${f(end - y)}" rx="3" fill="${col[j]}"/>`;
        start = -1;
      }
    }
  }
  const size = n * s + 2 * m;
  const data = { design: "Hadamard matrix", order: n, matrix: H };
  return wrap(size, size, `Weaving of order ${n}`, data, body, paper);
}

/** A rose window: v points on a circle, one curved triangle for every triple. */
export function window_(triples, v, { palette = "meadow" } = {}) {
  const { paper, ink } = PALETTES[palette];
  const kinds = new Map();
  const at = (k, r = 180) => {
    const a = (2 * Math.PI * k) / v - Math.PI / 2;
    return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
  };
  const kind = (t) => {
    const s = t.slice().sort((a, b) => a - b);
    const g = [s[1] - s[0], s[2] - s[1], v - s[2] + s[0]];
    const k = g.indexOf(Math.min(...g));
    return [g[k], g[(k + 1) % 3], g[(k + 2) % 3]].join("-");
  };
  triples.forEach((t) => kinds.set(kind(t), 0));
  [...kinds.keys()].sort().forEach((k, i) => kinds.set(k, i));
  const col = colours(palette, kinds.size);
  const order = triples
    .map((t) => {
      const [p, q, r] = t.map((k) => at(k));
      const area = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]));
      return [area, t];
    })
    .sort((a, b) => b[0] - a[0]);
  let body = "";
  for (const [, t] of order) {
    const s = t.slice().sort((a, b) => a - b);
    const p = s.map((k) => at(k));
    const mid = [0, 1].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);
    const bend = (a, b) =>
      [0, 1].map((k) => (a[k] + b[k]) / 2 + 0.25 * (mid[k] - (a[k] + b[k]) / 2));
    const q = [0, 1, 2].map((k) => bend(p[k], p[(k + 1) % 3]));
    const d = p
      .map(
        (a, k) =>
          `${k ? "" : `M${a.map(f).join(" ")}`}Q${q[k].map(f).join(" ")} ${p[(k + 1) % 3].map(f).join(" ")}`,
      )
      .join("");
    body += `<path d="${d}Z" fill="${col[kinds.get(kind(t))]}" fill-opacity=".34" stroke="${ink}" stroke-width=".7" stroke-linejoin="round"/>`;
  }
  body += `<circle cx="200" cy="200" r="180" fill="none" stroke="${ink}" stroke-width="1.5"/>`;
  for (let k = 0; k < v; k++) {
    const [x, y] = at(k);
    body += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${ink}"/>`;
  }
  const data = { design: "Steiner triple system", points: v, triples };
  return wrap(400, 400, `Rose window with ${v} points`, data, body, paper);
}

/** Read the numbers back from a picture and check them. Works on the SVG text alone. */
export function verify(svg) {
  const m = svg.match(/<metadata>(.*?)<\/metadata>/s);
  if (!m) return { ok: false, text: "This picture carries no numbers." };
  const d = JSON.parse(m[1]);
  if (d.squares) {
    const S = d.squares;
    const latin = S.every(isLatin);
    let pairs = 0;
    let good = 0;
    S.forEach((A, i) =>
      S.slice(i + 1).forEach((B) => {
        pairs++;
        if (latin && areOrthogonal(A, B)) good++;
      }),
    );
    const n = d.order;
    return {
      ok: latin && good === pairs,
      text: latin
        ? `${S.length} Latin squares of order ${n}; ${good} of ${pairs} pairs of layers are orthogonal, each with all ${n * n} combinations exactly once.`
        : "A layer is not a Latin square: something appears twice in a row or column.",
    };
  }
  if (d.matrix) {
    const ok = isHadamard(d.matrix);
    return {
      ok,
      text: `Any two of the ${d.order} threads ${ok ? "" : "do not "}agree in exactly half of the crossings.`,
    };
  }
  const ok = isSteiner(d.triples, d.points);
  return {
    ok,
    text: `Each of the ${(d.points * (d.points - 1)) / 2} pairs of points ${ok ? "lies" : "does not lie"} in exactly one of the ${d.triples.length} triangles.`,
  };
}
