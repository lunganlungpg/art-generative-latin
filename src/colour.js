// Palettes in OKLCH, a colour space in which equal steps look about equally large.

/** Lightness 0..1, chroma, hue in degrees -> '#rrggbb', with the chroma lowered until it fits. */
export function oklch(L, C, h) {
  const lin = ([l, a, b]) => {
    const [x, y, z] = [
      l + 0.3963377774 * a + 0.2158037573 * b,
      l - 0.1055613458 * a - 0.0638541728 * b,
      l - 0.0894841775 * a - 1.291485548 * b,
    ].map((v) => v ** 3);
    return [
      4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
      -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
      -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
    ];
  };
  const t = (h * Math.PI) / 180;
  let c = C;
  let rgb = lin([L, c * Math.cos(t), c * Math.sin(t)]);
  while (c > 0.001 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    c *= 0.95;
    rgb = lin([L, c * Math.cos(t), c * Math.sin(t)]);
  }
  const hex = (v) => {
    const x = Math.min(1, Math.max(0, v));
    const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(255 * s)
      .toString(16)
      .padStart(2, "0");
  };
  return "#" + rgb.map(hex).join("");
}

/** OKLab coordinates of '#rrggbb'. */
export function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const [l, m, s] = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Smallest distance between two colours of a palette, times 100. Above about 10 is easy to see. */
export function closest(palette) {
  const P = palette.map(oklab);
  let best = Infinity;
  P.forEach((a, i) =>
    P.slice(i + 1).forEach(
      (b) => (best = Math.min(best, 100 * Math.hypot(...a.map((x, k) => x - b[k])))),
    ),
  );
  return best;
}

export const PALETTES = {
  meadow: { paper: "#f6f3ea", ink: "#22302b", from: 20, to: 380, light: [0.5, 0.8], chroma: 0.13 },
  clay: { paper: "#f7efe6", ink: "#33231c", from: -30, to: 110, light: [0.38, 0.82], chroma: 0.13 },
  lagoon: {
    paper: "#eef4f4",
    ink: "#12262e",
    from: 130,
    to: 300,
    light: [0.38, 0.84],
    chroma: 0.12,
  },
  night: { paper: "#14161d", ink: "#e9e6dc", from: 0, to: 360, light: [0.6, 0.88], chroma: 0.13 },
};

/** n colours: hues spread over the range of the palette, lightness in two or three steps. */
export function colours(name, n) {
  const p = PALETTES[name];
  if (!p) throw new Error(`unknown palette ${name}`);
  const [low, high] = p.light;
  const steps = n > 5 ? 3 : 2;
  return Array.from({ length: n }, (_, i) =>
    oklch(
      low + ((high - low) * (i % steps)) / (steps - 1),
      p.chroma,
      p.from + ((p.to - p.from) * i) / (p.to - p.from === 360 ? n : Math.max(1, n - 1)),
    ),
  );
}
