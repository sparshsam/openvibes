#!/usr/bin/env node
/**
 * OpenVibes icon generator — derives every browser/PWA icon from one mark.
 *
 *   node scripts/generate-icons.js
 *   node scripts/generate-icons.js --help
 *
 * Mark: five rounded mint sound bars (#b6f6dc) on the deep-green tile (#071915),
 * matching public/icon.svg (viewBox 512). Canonical source: assets/app-icon/icon-source.png
 * (1024×1024). Outputs: PWA 192/512, Apple touch 180/152, favicon 16/32/ICO,
 * Windows tile 150. No dependencies; requires Node 18+.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { deflateSync } from "node:zlib";

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(
    "Usage: node scripts/generate-icons.js\nGenerates OpenVibes icons from an inline vector mark. Exit 0 on success.",
  );
  process.exit(0);
}

const ROOT = process.cwd();
const BG = [0x07, 0x19, 0x15];
const INK = [0xb6, 0xf6, 0xdc];
const SIZE = 1024;
const BARS = [
  [104, 228, 284],
  [180, 164, 348],
  [256, 92, 420],
  [332, 164, 348],
  [408, 228, 284],
].map(([x, y0, y1]) => [x * 2, y0 * 2, y1 * 2]);
const R = 40; // stroke-width 40 at 512 -> radius 40 at 1024

function capsuleDistance(px, py, [x, y0, y1]) {
  const cy = Math.min(Math.max(py, y0), y1);
  return Math.hypot(px - x, py - cy);
}
function sample(x, y) {
  let d = Infinity;
  for (const bar of BARS) d = Math.min(d, capsuleDistance(x, y, bar));
  return d <= R;
}
function renderMaster() {
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  const s = 2;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let hit = 0;
      for (let j = 0; j < s; j++)
        for (let i = 0; i < s; i++)
          if (sample(x + (i + 0.5) / s, y + (j + 0.5) / s)) hit++;
      const a = hit / (s * s);
      const o = (y * SIZE + x) * 4;
      for (let c = 0; c < 3; c++)
        rgba[o + c] = Math.round(BG[c] * (1 - a) + INK[c] * a);
      rgba[o + 3] = 255;
    }
  }
  return rgba;
}
const MASTER = renderMaster();

function resize(size) {
  const out = Buffer.alloc(size * size * 4);
  const sub = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0,
        g = 0,
        b = 0;
      for (let j = 0; j < sub; j++)
        for (let i = 0; i < sub; i++) {
          const sx = Math.min(
            SIZE - 1,
            Math.floor(((x + (i + 0.5) / sub) * SIZE) / size),
          );
          const sy = Math.min(
            SIZE - 1,
            Math.floor(((y + (j + 0.5) / sub) * SIZE) / size),
          );
          const o = (sy * SIZE + sx) * 4;
          r += MASTER[o];
          g += MASTER[o + 1];
          b += MASTER[o + 2];
        }
      const o = (y * size + x) * 4;
      const n = sub * sub;
      out[o] = Math.round(r / n);
      out[o + 1] = Math.round(g / n);
      out[o + 2] = Math.round(b / n);
      out[o + 3] = 255;
    }
  }
  return out;
}

// --- PNG (RGBA, 8-bit, filter 0) ---
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  const parts = [];
  images.forEach(({ size, data }, i) => {
    const o = 6 + i * 16;
    header[o] = size >= 256 ? 0 : size;
    header[o + 1] = size >= 256 ? 0 : size;
    header[o + 2] = 0;
    header[o + 3] = 0;
    header.writeUInt16LE(1, o + 4);
    header.writeUInt16LE(32, o + 6);
    header.writeUInt32LE(data.length, o + 8);
    header.writeUInt32LE(offset, o + 12);
    offset += data.length;
    parts.push(data);
  });
  return Buffer.concat([header, ...parts]);
}
function writeOut(rel, buf) {
  const full = join(ROOT, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, buf);
  console.log("wrote", rel, buf.length, "bytes");
}

writeOut("assets/app-icon/icon-source.png", png(SIZE, MASTER));
for (const [rel, size] of [
  ["public/512.png", 512],
  ["public/192.png", 192],
  ["public/180.png", 180],
  ["public/apple-touch-icon.png", 180],
  ["public/apple-touch-icon-152x152.png", 152],
  ["public/mstile-150x150.png", 150],
  ["public/favicon-32x32.png", 32],
  ["public/favicon-16x16.png", 16],
])
  writeOut(rel, png(size, resize(size)));
writeOut(
  "public/favicon.ico",
  ico([
    { size: 16, data: png(16, resize(16)) },
    { size: 32, data: png(32, resize(32)) },
  ]),
);
