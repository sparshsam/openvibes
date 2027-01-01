// Algorithm 2. Hash stable domain labels, then avalanche each counter value.
function avalanche(x: number) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
}
export function derive(seed: number, label: string) {
  let key = (seed ^ 0x811c9dc5) >>> 0;
  for (const c of "ov2/" + label)
    key = Math.imul(key ^ c.charCodeAt(0), 16777619);
  return avalanche(key);
}
export function random(seed: number, label = "draw") {
  let counter = derive(seed, label);
  return () => {
    counter = (counter + 0x9e3779b9) >>> 0;
    return avalanche(counter) / 4294967296;
  };
}
