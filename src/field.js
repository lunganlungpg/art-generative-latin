// Finite fields GF(q) for q = p^k. Elements are the numbers 0 ... q-1; their digits in base p are
// the coefficients of a polynomial, lowest power first.

/** Prime and exponent of q, or null if q is not a prime power. */
export function primePower(q) {
  if (!Number.isInteger(q) || q < 2) return null;
  let p = 2;
  while (q % p) p++;
  let k = 0;
  for (let r = q; r > 1; r /= p) {
    if (r % p) return null;
    k++;
  }
  return { p, k };
}

const digits = (x, p, k) =>
  Array.from({ length: k }, () => {
    const d = x % p;
    x = (x - d) / p;
    return d;
  });
const number = (d, p) => d.reduceRight((s, v) => s * p + v, 0);

/** Product of two polynomials modulo a monic polynomial, given without its leading 1. */
function times(a, b, modulus, p) {
  const k = modulus.length;
  const out = new Array(2 * k - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] = (out[i + j] + x * y) % p)));
  for (let i = out.length - 1; i >= k; i--) {
    const c = out[i];
    for (let j = 0; j < k; j++) out[i - k + j] = (((out[i - k + j] - c * modulus[j]) % p) + p) % p;
  }
  return out.slice(0, k);
}

/** Addition and multiplication tables of GF(q). */
export function galoisField(q) {
  const pk = primePower(q);
  if (!pk) throw new Error(`there is no field with ${q} elements`);
  const { p, k } = pk;
  const D = Array.from({ length: q }, (_, x) => digits(x, p, k));
  const add = D.map((a) =>
    D.map((b) =>
      number(
        a.map((x, i) => (x + b[i]) % p),
        p,
      ),
    ),
  );
  // Take the first monic polynomial of degree k for which every element has an inverse.
  for (let m = 0; m < q; m++) {
    const mul = D.map((a) => D.map((b) => number(times(a, b, digits(m, p, k), p), p)));
    if (mul.slice(1).every((row) => row.includes(1))) return { q, p, k, add, mul };
  }
  throw new Error("unreachable: an irreducible polynomial always exists");
}
