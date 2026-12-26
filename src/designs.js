// Orthogonal Latin squares, Hadamard matrices and Steiner triple systems, each with a check.
import { galoisField, primePower } from "./field.js";

const range = (n) => Array.from({ length: n }, (_, i) => i);
const table = (n, f) => range(n).map((i) => range(n).map((j) => f(i, j)));

/** q - 1 mutually orthogonal Latin squares over GF(q): L_a(i, j) = a i + j. The maximum. */
export function fieldSquares(q) {
  const { add, mul } = galoisField(q);
  return range(q - 1).map((a) => table(q, (i, j) => add[mul[a + 1][i]][j]));
}

/** MacNeish: squares of orders m and n give squares of order m n. */
export function product(A, B) {
  const [m, n] = [A[0].length, B[0].length];
  return range(Math.min(A.length, B.length)).map((k) =>
    table(m * n, (i, j) => A[k][(i / n) | 0][(j / n) | 0] * n + B[k][i % n][j % n]),
  );
}

/**
 * Two orthogonal squares of order 10, which Euler thought impossible. Parker's idea: numbers
 * modulo 7 and three extra symbols. A small table of differences is found by search, then turned
 * around seven times.
 */
export function squaresOfOrder10() {
  const pairs = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ];
  const used = pairs.map(() => new Set());
  const columns = [];
  const fill = (c) => {
    if (c === 12) return true;
    const blank = c % 4;
    const rows = range(4).filter((r) => r !== blank);
    for (let a = 1; a < 7; a++)
      for (let b = 1; b < 7; b++) {
        if (a === b) continue;
        const v = [null, null, null, null];
        [v[rows[0]], v[rows[1]], v[rows[2]]] = [0, a, b];
        const d = pairs.map(([x, y]) =>
          v[x] === null || v[y] === null ? null : (v[x] - v[y] + 7) % 7,
        );
        if (d.some((x, i) => x !== null && used[i].has(x))) continue;
        d.forEach((x, i) => x !== null && used[i].add(x));
        columns.push(v);
        if (fill(c + 1)) return true;
        columns.pop();
        d.forEach((x, i) => x !== null && used[i].delete(x));
      }
    return false;
  };
  if (!fill(0)) throw new Error("unreachable: the search always succeeds");
  const runs = [];
  const seen = [0, 0, 0, 0];
  for (const v of [[0, 0, 0, 0], ...columns]) {
    const extra = v.map((x, r) => (x === null ? 7 + seen[r]++ : 0));
    for (let g = 0; g < 7; g++) runs.push(v.map((x, r) => (x === null ? extra[r] : (x + g) % 7)));
  }
  for (const [i, j] of range(9).map((x) => [(x / 3) | 0, x % 3]))
    runs.push([7 + i, 7 + j, 7 + ((i + j) % 3), 7 + ((2 * i + j) % 3)]);
  const A = table(10, () => null);
  const B = table(10, () => null);
  for (const [i, j, a, b] of runs) {
    A[i][j] = a;
    B[i][j] = b;
  }
  return [A, B];
}

/** As many orthogonal squares as this package can build for order n. */
export function squares(n) {
  if (n === 10) return squaresOfOrder10();
  if (primePower(n)) return fieldSquares(n);
  let rest = n;
  let out = null;
  for (let p = 2; rest > 1; p++) {
    let q = 1;
    while (rest % p === 0) {
      q *= p;
      rest /= p;
    }
    if (q > 1) out = out ? product(out, fieldSquares(q)) : fieldSquares(q);
  }
  return out;
}

export const isLatin = (L) => {
  const n = L.length;
  const full = (x) => new Set(x).size === n && x.every((v) => v >= 0 && v < n);
  return L.every(full) && range(n).every((j) => full(L.map((r) => r[j])));
};

/** How often each pair (A, B) occurs. Orthogonal means: every pair exactly once. */
export function pairCounts(A, B) {
  const n = A.length;
  const C = table(n, () => 0);
  A.forEach((row, i) => row.forEach((a, j) => C[a][B[i][j]]++));
  return C;
}
export const areOrthogonal = (A, B) => pairCounts(A, B).every((r) => r.every((x) => x === 1));

/** All Latin squares of order n whose first row and column are 0, 1, ..., n-1. */
export function* reducedSquares(n) {
  const L = table(n, (i, j) => (i === 0 ? j : j === 0 ? i : -1));
  const row = range(n).map((i) => (i === 0 ? (1 << n) - 1 : 1 << i));
  const col = range(n).map((j) => (j === 0 ? (1 << n) - 1 : 1 << j));
  function* go(c) {
    if (c === n * n) {
      yield L.map((r) => r.slice());
      return;
    }
    const i = (c / n) | 0;
    const j = c % n;
    if (i === 0 || j === 0) {
      yield* go(c + 1);
      return;
    }
    for (let v = 0; v < n; v++) {
      const b = 1 << v;
      if (row[i] & b || col[j] & b) continue;
      L[i][j] = v;
      row[i] |= b;
      col[j] |= b;
      yield* go(c + 1);
      row[i] ^= b;
      col[j] ^= b;
    }
    L[i][j] = -1;
  }
  yield* go(0);
}

/** Transversals: n cells in different rows and columns with different symbols. */
export function transversals(L) {
  const n = L.length;
  const out = [];
  const pick = [];
  const go = (i, cols, syms) => {
    if (i === n) {
      out.push(pick.slice());
      return;
    }
    for (let j = 0; j < n; j++) {
      if (cols & (1 << j) || syms & (1 << L[i][j])) continue;
      pick.push(j);
      go(i + 1, cols | (1 << j), syms | (1 << L[i][j]));
      pick.pop();
    }
  };
  go(0, 0, 0);
  return out;
}

/** A square orthogonal to L, or null. It exists if n transversals cover all cells. */
export function mate(L) {
  const n = L.length;
  const T = transversals(L);
  const start = range(n).map((j) => T.filter((t) => t[0] === j));
  const used = range(n).map(() => 0);
  const M = table(n, () => -1);
  const go = (k) => {
    if (k === n) return true;
    for (const t of start[k]) {
      if (t.some((j, i) => used[i] & (1 << j))) continue;
      t.forEach((j, i) => {
        used[i] |= 1 << j;
        M[i][j] = k;
      });
      if (go(k + 1)) return true;
      t.forEach((j, i) => (used[i] ^= 1 << j));
    }
    return false;
  };
  return go(0) ? M : null;
}

/** Hadamard matrix of order n with entries +1 and -1 (Sylvester, Paley), or null. */
export function hadamard(n) {
  if (n === 1) return [[1]];
  if (n === 2)
    return [
      [1, 1],
      [1, -1],
    ];
  if (n % 4) return null;
  const chi = (q) => {
    const { add, mul } = galoisField(q);
    const squaresSet = new Set(range(q - 1).map((x) => mul[x + 1][x + 1]));
    const minus = range(q).map((x) => add[x].indexOf(0));
    return table(q, (i, j) => (i === j ? 0 : squaresSet.has(add[i][minus[j]]) ? 1 : -1));
  };
  if (primePower(n - 1) && (n - 1) % 4 === 3) {
    const Q = chi(n - 1);
    return table(n, (i, j) => (i === 0 ? 1 : j === 0 ? -1 : i === j ? 1 : Q[i - 1][j - 1]));
  }
  const q = n / 2 - 1;
  if (primePower(q) && q % 4 === 1) {
    const Q = chi(q);
    const C = table(q + 1, (i, j) => (i === j ? 0 : i === 0 || j === 0 ? 1 : Q[i - 1][j - 1]));
    const small = (x, d) =>
      d
        ? [
            [1, -1],
            [-1, -1],
          ]
        : [
            [x, x],
            [x, -x],
          ];
    return table(n, (i, j) => {
      const [a, b] = [(i / 2) | 0, (j / 2) | 0];
      return small(C[a][b], a === b)[i % 2][j % 2];
    });
  }
  const half = hadamard(n / 2);
  return (
    half && table(n, (i, j) => half[i % (n / 2)][j % (n / 2)] * (i >= n / 2 && j >= n / 2 ? -1 : 1))
  );
}
export const isHadamard = (H) =>
  H.every((a, i) =>
    H.every((b, j) => a.reduce((s, x, k) => s + x * b[k], 0) === (i === j ? H.length : 0)),
  );

/** Steiner triple system on v points: every pair of points lies in exactly one triple. */
export function steiner(v) {
  if (v < 3 || (v % 6 !== 1 && v % 6 !== 3)) return null;
  const out = [];
  if (v % 6 === 3) {
    // Bose: points (x, l) with x modulo m = v / 3 and level l = 0, 1, 2
    const m = v / 3;
    const op = (x, y) => (((x + y) * (m + 1)) / 2) % m;
    const id = (x, l) => x + m * (l % 3);
    for (let x = 0; x < m; x++) out.push([id(x, 0), id(x, 1), id(x, 2)]);
    for (let l = 0; l < 3; l++)
      for (let x = 0; x < m; x++)
        for (let y = x + 1; y < m; y++) out.push([id(x, l), id(y, l), id(op(x, y), l + 1)]);
    return out;
  }
  // Skolem: v = 6 t + 1, one extra point
  const t = (v - 1) / 6;
  const m = 2 * t;
  const op = (x, y) => {
    const s = (x + y) % m;
    return s % 2 ? (s - 1) / 2 + t : s / 2;
  };
  const id = (x, l) => x + m * (l % 3);
  for (let x = 0; x < t; x++) out.push([id(x, 0), id(x, 1), id(x, 2)]);
  for (let l = 0; l < 3; l++) {
    for (let x = 0; x < t; x++) out.push([v - 1, id(x + t, l), id(x, l + 1)]);
    for (let x = 0; x < m; x++)
      for (let y = x + 1; y < m; y++) out.push([id(x, l), id(y, l), id(op(x, y), l + 1)]);
  }
  return out;
}
export function isSteiner(triples, v) {
  const C = table(v, () => 0);
  for (const t of triples) for (const a of t) for (const b of t) if (a !== b) C[a][b]++;
  return C.every((r, i) => r.every((x, j) => x === (i === j ? 0 : 1)));
}
