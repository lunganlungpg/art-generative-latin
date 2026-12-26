// Rebuild results/ and assets/: node examples/run.js [--quick]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as A from "../src/index.js";
import { QUICK, ROOT, save, table } from "./figs.js";

// 1. What can be built, and is it right?
table(
  "squares",
  [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => {
    const S = n === 6 ? A.fieldSquares(5).slice(0, 0) : A.squares(n);
    let good = 0;
    let all = 0;
    S.forEach((L, i) =>
      S.slice(i + 1).forEach((M) => {
        all++;
        good += A.areOrthogonal(L, M);
      }),
    );
    return {
      order: n,
      squares: S.length,
      upper_limit: n - 1,
      pairs_checked: all,
      pairs_right: good,
    };
  }),
);

// 2. Euler's problem of the 36 officers, by trying everything
{
  const start = performance.now();
  let count = 0;
  let mates = 0;
  let none = 0;
  let most = 0;
  for (const L of A.reducedSquares(6)) {
    count++;
    const T = A.transversals(L).length;
    none += T === 0;
    most = Math.max(most, T);
    mates += A.mate(L) !== null;
  }
  const row = {
    reduced_squares: count,
    without_transversal: none,
    most_transversals: most,
    with_a_partner: mates,
  };
  table("order6", [row]);
  console.log(`  ${((performance.now() - start) / 1000).toFixed(2)} s`);
}

// 3. Could one find orthogonal squares by luck?
{
  const rows = [];
  for (const n of [3, 4, 5]) {
    const all = [...A.reducedSquares(n)];
    const u = A.random(1);
    const draw = () =>
      A.shuffleSquares([all[Math.floor(u() * all.length)]], Math.floor(u() * 1e9))[0];
    const tries = QUICK ? 2000 : 200000;
    let hits = 0;
    for (let k = 0; k < tries; k++) hits += A.areOrthogonal(draw(), draw());
    rows.push({ order: n, tries, share_orthogonal: hits / tries });
  }
  table("luck", rows, 3);
}

// 4. The proof is about numbers. Can the eye see the difference?
table(
  "colours",
  Object.keys(A.PALETTES).flatMap((p) =>
    [5, 7, 9, 11, 13].map((n) => ({
      palette: p,
      order: n,
      closest_colours: A.closest(A.colours(p, n)),
    })),
  ),
  3,
);

if (!QUICK) {
  const S = (n, seed, k = 4) => A.shuffleSquares(A.squares(n), seed).slice(0, k);
  const files = {
    "quilt-7": A.quilt(S(7, 3), { palette: "meadow" }),
    "quilt-10": A.quilt(S(10, 5), { palette: "night" }),
    "quilt-11": A.quilt(S(11, 2), { palette: "lagoon" }),
    "plotter-5": A.quilt(S(5, 4), { palette: "clay", style: "plotter" }),
    "weaving-16": A.weaving(A.shuffleHadamard(A.hadamard(16), 2), { palette: "clay" }),
    "window-13": A.window_(A.steiner(13), 13, { palette: "lagoon" }),
  };
  mkdirSync(join(ROOT, "assets"), { recursive: true });
  for (const [name, svg] of Object.entries(files)) {
    if (!A.verify(svg).ok) throw new Error(name);
    writeFileSync(join(ROOT, "assets", `${name}.svg`), svg);
  }
  const part = (svg, size) => {
    const [, w] = svg.match(/viewBox="0 0 ([\d.]+)/);
    const inner = svg.replace(/^.*?<\/metadata>/s, "").replace("</svg>\n", "");
    return { svg: `<g transform="scale(${size / w})">${inner}</g>`, w: size, h: size };
  };
  save(
    "gallery",
    [files["quilt-7"], files["quilt-10"], files["weaving-16"], files["window-13"]].map((s) =>
      part(s, 300),
    ),
  );
}
