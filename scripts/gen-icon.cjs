const zlib = require('zlib');
const fs = require('fs');

const SIZE = 256;
const raw = Buffer.alloc(SIZE * SIZE * 4 + SIZE); // +SIZE for filter byte per row

for (let y = 0; y < SIZE; y++) {
  const rowStart = y * (SIZE * 4 + 1);
  raw[rowStart] = 0; // filter: none
  for (let x = 0; x < SIZE; x++) {
    const cx = x - SIZE / 2;
    const cy = y - SIZE / 2;
    const dist = Math.sqrt(cx * cx + cy * cy);

    // rounded rect background
    const rx = Math.abs(cx) - 90;
    const ry = Math.abs(cy) - 90;
    const rr = Math.max(rx, ry);
    const bgAlpha = 1 - Math.max(0, Math.min(1, (rr + 20) / 20));

    const isInside = rr <= 0;
    const isBorder = rr > 0 && rr <= 3;

    let r = 0, g = 0, b = 0, a = 0;

    if (isInside || isBorder) {
      if (isBorder) {
        r = 102; g = 204; b = 255; a = 180;
      } else {
        r = 20; g = 30; b = 50; a = 240;
      }
    } else if (bgAlpha > 0) {
      r = 102; g = 204; b = 255; a = Math.round(bgAlpha * 40);
    }

    // timeline bars inside
    if (isInside) {
      const barH = 14;
      const barW = 55;
      const gap = 22;
      const bars = [
        { bx: -28, by: -36, w: barW + 15 },
        { bx: 8, by: -36 + gap, w: barW - 8 },
        { bx: -40, by: -36 + gap * 2, w: barW + 10 },
        { bx: -12, by: -36 + gap * 3, w: barW + 20 },
        { bx: -32, by: -36 + gap * 4, w: barW - 5 },
      ];
      for (const bar of bars) {
        if (cy >= bar.by && cy < bar.by + barH && cx >= bar.bx && cx < bar.bx + bar.w) {
          const bxRel = (cx - bar.bx) / bar.w;
          const alpha = 1 - bxRel * 0.25;
          r = 102; g = 204; b = 255; a = Math.round(140 + alpha * 90);
        }
      }
      // left accent dots
      for (const bar of bars) {
        const dx = cx - (bar.bx + 4);
        const dy = cy - (bar.by + barH / 2);
        if (Math.sqrt(dx * dx + dy * dy) <= 4) {
          r = 102; g = 204; b = 255; a = 255;
        }
      }
    }

    const pos = rowStart + 1 + x * 4;
    raw[pos] = r;
    raw[pos + 1] = g;
    raw[pos + 2] = b;
    raw[pos + 3] = a;
  }
}

const compressed = zlib.deflateSync(raw, { level: 9 });

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeB = Buffer.from(type);
  const crc = Buffer.alloc(4);
  const crcData = Buffer.concat([typeB, data]);
  crc.writeUInt32BE(crc32(crcData));
  return Buffer.concat([len, typeB, data, crc]);
}

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // color type: RGBA
ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

const png = Buffer.concat([
  signature,
  chunk('IHDR', ihdr),
  chunk('IDAT', compressed),
  chunk('IEND', Buffer.alloc(0)),
]);

fs.writeFileSync('public/icon.png', png);
console.log('Icon generated: public/icon.png (' + png.length + ' bytes)');
