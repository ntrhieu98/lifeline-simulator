export const uid = () => Math.random().toString(36).slice(2, 9);
export const ri = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)] ?? arr[0]!;

export function rng(seed: number) {
  let x = Math.abs(seed) % 2147483647 || 12345;
  return () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
}
