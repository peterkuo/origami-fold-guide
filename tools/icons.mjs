// Original geometric origami crane icon rendered with pure Node.js zlib (no external deps).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n >>> 0);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function pointInTri(px, py, a, b, c) {
  const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
  const d1 = s([px, py], a, b);
  const d2 = s([px, py], b, c);
  const d3 = s([px, py], c, a);
  const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
  const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
  return !(hasNeg && hasPos);
}

// Faceted crane silhouette on normalized [0..1] x [0..1] canvas.
const facets = [
  // Back wing (soft warm cream)
  { pts: [[0.50, 0.56], [0.22, 0.14], [0.46, 0.44]], color: [0xdf, 0xd8, 0xc8] },
  // Tail
  { pts: [[0.49, 0.68], [0.16, 0.25], [0.36, 0.54]], color: [0xe8, 0xe2, 0xd4] },
  // Body diamond lower
  { pts: [[0.33, 0.54], [0.64, 0.55], [0.49, 0.72]], color: [0xfa, 0xf7, 0xef] },
  // Neck
  { pts: [[0.56, 0.66], [0.66, 0.55], [0.78, 0.27]], color: [0xf4, 0xef, 0xe4] },
  // Beak / head
  { pts: [[0.78, 0.27], [0.71, 0.31], [0.87, 0.33]], color: [0xc6, 0x5c, 0x4b] },
  // Front wing (crisp bright washi with muted vermilion valley highlight on fold)
  { pts: [[0.32, 0.55], [0.64, 0.55], [0.29, 0.22]], color: [0xff, 0xfe, 0xf9] },
  // Subtle wing inner shadow triangle
  { pts: [[0.32, 0.55], [0.48, 0.55], [0.29, 0.22]], color: [0xec, 0xe7, 0xdb] }
];

function sampleColor(u, v) {
  let c = [0x2c, 0x4c, 0x62]; // Deep aizome indigo backdrop
  // Subtle crisp diagonal paper background texture
  if (u + v > 1.38) c = [0x25, 0x40, 0x54];
  else if (u + v < 0.58) c = [0x33, 0x57, 0x70];
  for (const f of facets) {
    if (pointInTri(u, v, f.pts[0], f.pts[1], f.pts[2])) {
      c = f.color;
    }
  }
  return c;
}

mkdirSync('icons', { recursive: true });
for (const size of [180, 192, 512]) {
  const rowLen = size * 3 + 1;
  const raw = Buffer.alloc(rowLen * size);
  const sub = [0.25, 0.75];
  for (let y = 0; y < size; y++) {
    raw[y * rowLen] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (const oy of sub) {
        for (const ox of sub) {
          const c = sampleColor((x + ox) / size, (y + oy) / size);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const off = y * rowLen + 1 + x * 3;
      raw[off] = r >> 2;
      raw[off + 1] = g >> 2;
      raw[off + 2] = b >> 2;
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(size), u32(size), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + size + '.png', png);
}
console.log('Generated crane icons: 180, 192, 512');
