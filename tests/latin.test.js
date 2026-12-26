import assert from "node:assert/strict";
import { test } from "node:test";
import * as A from "../src/index.js";

const range = (n) => Array.from({ length: n }, (_, i) => i);

test("fields: all axioms", () => {
  for (const q of [2, 3, 4, 5, 7, 8, 9, 16, 25]) {
    const { add, mul } = A.galoisField(q);
    const E = range(q);
    for (const a of E) {
      assert.equal(add[a][0], a);
      assert.equal(mul[a][1], a);
      assert.ok(add[a].includes(0));
      for (const b of E) {
        assert.equal(add[a][b], add[b][a]);
        assert.equal(mul[a][b], mul[b][a]);
        for (const c of q <= 9 ? E : [3, 7]) {
          assert.equal(mul[a][add[b][c]], add[mul[a][b]][mul[a][c]]);
          assert.equal(mul[a][mul[b][c]], mul[mul[a][b]][c]);
        }
      }
    }
  }
  assert.throws(() => A.galoisField(6));
});

test("squares: Latin and orthogonal, with the largest possible number for prime powers", () => {
  const want = { 3: 2, 4: 3, 5: 4, 7: 6, 8: 7, 9: 8, 10: 2, 11: 10, 12: 2, 13: 12, 15: 2, 20: 3 };
  for (const [n, count] of Object.entries(want)) {
    const S = A.squares(+n);
    assert.equal(S.length, count, `order ${n}`);
    S.forEach((L, i) => {
      assert.ok(A.isLatin(L));
      S.slice(i + 1).forEach((M) => assert.ok(A.areOrthogonal(L, M)));
    });
  }
});

test("order 6: Euler was right about this one", () => {
  let all = 0;
  for (const L of A.reducedSquares(6)) {
    all++;
    assert.equal(A.mate(L), null);
  }
  assert.equal(all, 9408); // the known number of reduced squares
});

test("the search for a mate works where one exists", () => {
  const L = A.fieldSquares(5)[0];
  const M = A.mate(L);
  assert.ok(A.isLatin(M) && A.areOrthogonal(L, M));
  // a cyclic square of even order has no transversal at all
  const C = range(4).map((i) => range(4).map((j) => (i + j) % 4));
  assert.equal(A.transversals(C).length, 0);
  assert.equal([...A.reducedSquares(4)].length, 4);
  assert.equal([...A.reducedSquares(5)].length, 56);
});

test("Hadamard matrices for all orders up to 52", () => {
  for (let n = 4; n <= 52; n += 4) assert.ok(A.isHadamard(A.hadamard(n)), `order ${n}`);
  assert.equal(A.hadamard(6), null);
});

test("Steiner systems: right size, every pair once", () => {
  for (const v of [3, 7, 9, 13, 15, 19, 21, 25, 27, 31]) {
    const T = A.steiner(v);
    assert.equal(T.length, (v * (v - 1)) / 6);
    assert.ok(A.isSteiner(T, v));
  }
  assert.equal(A.steiner(8), null);
});

test("shuffling keeps the design", () => {
  const S = A.shuffleSquares(A.squares(7), 5);
  assert.ok(S.every(A.isLatin) && A.areOrthogonal(S[0], S[3]));
  assert.notDeepEqual(S[0], A.squares(7)[0]);
  assert.deepEqual(A.shuffleSquares(A.squares(7), 5), S);
});

test("shuffled matrices and triples stay what they are", () => {
  assert.ok(A.isHadamard(A.shuffleHadamard(A.hadamard(16), 3)));
  assert.ok(A.isSteiner(A.shuffleTriples(A.steiner(13), 13, 3), 13));
});

test("pictures carry a certificate that detects damage", () => {
  const S = A.shuffleSquares(A.squares(5), 1).slice(0, 4);
  const good = A.verify(A.quilt(S));
  assert.ok(good.ok);
  assert.match(good.text, /6 of 6 pairs/);
  const bad = structuredClone(S);
  [bad[1][0][0], bad[1][0][1]] = [bad[1][0][1], bad[1][0][0]];
  assert.equal(A.verify(A.quilt(bad)).ok, false);
  assert.ok(A.verify(A.weaving(A.hadamard(12))).ok);
  assert.ok(A.verify(A.window_(A.steiner(9), 9)).ok);
  assert.equal(A.verify("<svg></svg>").ok, false);
});

test("the drawing shows the numbers of the certificate", () => {
  const S = A.squares(5).slice(0, 3);
  const svg = A.quilt(S, { palette: "clay" });
  const col = A.colours("clay", 5);
  const tiles = [...svg.matchAll(/rotate\(([\d.]+)\) scale\([\d.]+\)" d="([^"]+)" fill="(#\w+)"/g)];
  assert.equal(tiles.length, 25);
  tiles.forEach(([, turn, shape, colour], k) => {
    const [i, j] = [(k / 5) | 0, k % 5];
    assert.equal(colour, col[S[0][i][j]]);
    assert.equal(shape, A.SHAPES[S[1][i][j]][1]);
    assert.equal(+turn, 72 * S[2][i][j]);
  });
});

test("colours: valid, different, and OKLab agrees with itself", () => {
  for (const name of Object.keys(A.PALETTES)) {
    const c = A.colours(name, 7);
    assert.ok(c.every((x) => /^#[0-9a-f]{6}$/.test(x)));
    assert.equal(new Set(c).size, 7);
  }
  const [L, a, b] = A.oklab(A.oklch(0.7, 0.1, 40));
  assert.ok(Math.abs(L - 0.7) < 0.01 && Math.abs(Math.hypot(a, b) - 0.1) < 0.01);
  assert.equal(A.oklab("#ffffff")[0].toFixed(3), "1.000");
});

test("too large quilts are refused", () => {
  assert.throws(() => A.quilt(A.squares(16)));
});

test("a plotter changes every pen only once", () => {
  const n = 7;
  const svg = A.quilt(A.squares(n).slice(0, 4), { style: "plotter" });
  const order = [...svg.matchAll(/ stroke="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
  assert.equal(order.length, n + 1); // the frame and one layer for each colour
  assert.equal(new Set(order).size, n + 1);
  const layers = svg.split('inkscape:groupmode="layer"').slice(1);
  assert.equal((layers[0].match(/<rect/g) ?? []).length, n * n);
  for (const l of layers.slice(1)) assert.equal((l.match(/<path/g) ?? []).length, n);
  assert.ok(A.verify(svg).ok);
  assert.ok(!A.quilt(A.squares(n)).includes("inkscape"));
});

test("a size on paper", () => {
  const svg = A.weaving(A.hadamard(12));
  const [w, h] = svg
    .match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
    .slice(1)
    .map(Number);
  const big = A.onPaper(svg, 190);
  assert.match(big, /<svg width="190mm" height="[\d.]+mm" /);
  assert.ok(Math.abs(+big.match(/height="([\d.]+)mm"/)[1] - (190 * h) / w) < 0.01);
  assert.ok(A.verify(big).ok);
  assert.throws(() => A.onPaper(svg, 0));
});
