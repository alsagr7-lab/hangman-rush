// Sine, cosine and arctangent built from + − × ÷ and square roots only. Those give the same answer to the last bit in
// every browser and in the server, which Math.sin and friends don't promise; the server replays a solo run step by
// step to check its score, so the road, the traffic and the driving must come out exactly the same everywhere.
const TAU = 6.283185307179586, PI = 3.141592653589793, H = 1.5707963267948966;
const S3 = -1 / 6, S5 = 1 / 120, S7 = -1 / 5040, S9 = 1 / 362880, S11 = -1 / 39916800, S13 = 1 / 6227020800, S15 = -1 / 1307674368000, S17 = 1 / 355687428096000;
export function dsin(x) {
  x -= Math.floor(x / TAU + .5) * TAU;                          // -π..π
  if (x > H) x = PI - x; else if (x < -H) x = -PI - x;          // -π/2..π/2
  const q = x * x;
  return x * (1 + q * (S3 + q * (S5 + q * (S7 + q * (S9 + q * (S11 + q * (S13 + q * (S15 + q * S17))))))));
}
export const dcos = x => dsin(x + H);
export function datan(x) {
  let k = 1; for (let i = 0; i < 3; i++) { x = x / (1 + Math.sqrt(1 + x * x)); k *= 2; }   // atan x = 2 atan(x / (1 + √(1+x²)))
  const q = x * x; let s = 0; for (let n = 15; n >= 1; n -= 2) s = 1 / n - q * s;          // x − x³/3 + x⁵/5 …
  return k * x * s;
}
export function datan2(y, x) {
  if (x > 0) return datan(y / x);
  if (x < 0) return y >= 0 ? datan(y / x) + PI : datan(y / x) - PI;
  return y > 0 ? H : y < 0 ? -H : 0;
}
export const dhypot = (a, b) => Math.sqrt(a * a + b * b);
