import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public");
mkdirSync(out, { recursive: true });

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function png(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) { raw[y * stride] = 0; rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4); }
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TOP = hex("#17c9b4"), BOT = hex("#0b5d57"), WHITE = [255, 255, 255];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
function roundedInside(x, y, s, r) { const cx = clamp(x, r, s - r), cy = clamp(y, r, s - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r; }
function dSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
const TWO = [[.18,.28],[.22,.14],[.36,.06],[.52,.06],[.66,.14],[.70,.28],[.64,.42],[.22,.82],[.72,.82]];
function paint(buf, S, bleed) {
  const r = S * 0.225, rcx = S * 0.42, rcy = S * 0.42, ro = S * 0.28, ri = S * 0.17;
  const pts = TWO.map(([u, v]) => [(0.56 + u * 0.32) * S, (0.56 + v * 0.32) * S]);
  const stroke = S * 0.05;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, px = x + 0.5, py = y + 0.5;
    if (!bleed && !roundedInside(px, py, S, r)) { buf[i + 3] = 0; continue; }
    const t = py / S;
    let col = [lerp(TOP[0], BOT[0], t), lerp(TOP[1], BOT[1], t), lerp(TOP[2], BOT[2], t)];
    const sheen = Math.max(0, 1 - Math.hypot(px - S * 0.28, py - S * 0.22) / (S * 0.9));
    col = col.map(c => Math.min(255, c + sheen * 26));
    const d = Math.hypot(px - rcx, py - rcy);
    if (d <= ro && d >= ri) col = WHITE;
    else for (let k = 0; k < pts.length - 1; k++) if (dSeg(px, py, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]) < stroke) { col = WHITE; break; }
    buf[i] = col[0] | 0; buf[i + 1] = col[1] | 0; buf[i + 2] = col[2] | 0; buf[i + 3] = 255;
  }
}
function render(size, bleed) {
  const S = size * 2, hi = Buffer.alloc(S * S * 4); paint(hi, S, bleed);
  const lo = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const i = ((y * 2 + dy) * S + (x * 2 + dx)) * 4, al = hi[i + 3] / 255;
      r += hi[i] * al; g += hi[i + 1] * al; b += hi[i + 2] * al; a += hi[i + 3];
    }
    const o = (y * size + x) * 4, A = a / 4; lo[o + 3] = A;
    if (A > 0) { lo[o] = r / 4 / (A / 255); lo[o + 1] = g / 4 / (A / 255); lo[o + 2] = b / 4 / (A / 255); }
  }
  return png(size, size, lo);
}
const files = [["icon-192.png", render(192, false)], ["icon-512.png", render(512, false)], ["icon-maskable-512.png", render(512, true)], ["apple-touch-icon.png", render(180, true)]];
for (const [name, buf] of files) { writeFileSync(join(out, name), buf); console.log("✓ public/" + name + "  (" + buf.length + " byte)"); }
