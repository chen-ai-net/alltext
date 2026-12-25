import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_JPG = path.join(ROOT, 'logos.jpg');
const TMP_PNG = '/tmp/alltext_logos_source.png';
const OUT_DIR = path.join(ROOT, 'src', 'assets', 'clients');

execFileSync('sips', ['-s', 'format', 'png', SRC_JPG, '--out', TMP_PNG], { stdio: 'ignore' });

// CRC32 & PNG encoder
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}
function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// Decode source PNG
const buf = fs.readFileSync(TMP_PNG);
let pos = 8, width = 0, height = 0, colorType = 0;
const idat = [];
while (pos < buf.length) {
  const len = buf.readUInt32BE(pos);
  const type = buf.toString('ascii', pos + 4, pos + 8);
  const data = buf.subarray(pos + 8, pos + 8 + len);
  if (type === 'IHDR') {
    width = data.readUInt32BE(0);
    height = data.readUInt32BE(4);
    colorType = data[9];
  } else if (type === 'IDAT') {
    idat.push(data);
  }
  pos += 12 + len;
}
const bpp = colorType === 6 ? 4 : 3;
const raw = zlib.inflateSync(Buffer.concat(idat));
const pixels = Buffer.alloc(width * height * bpp);
const stride = width * bpp;
for (let y = 0; y < height; y++) {
  const filter = raw[y * (stride + 1)];
  const rowStart = y * (stride + 1) + 1;
  const outStart = y * stride;
  for (let i = 0; i < stride; i++) {
    let val = raw[rowStart + i];
    const a = i >= bpp ? pixels[outStart + i - bpp] : 0;
    const b = y > 0 ? pixels[outStart - stride + i] : 0;
    const c = y > 0 && i >= bpp ? pixels[outStart - stride + i - bpp] : 0;
    if (filter === 1) val = (val + a) & 255;
    else if (filter === 2) val = (val + b) & 255;
    else if (filter === 3) val = (val + ((a + b) >> 1)) & 255;
    else if (filter === 4) {
      const p = a + b - c;
      const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      val = (val + pr) & 255;
    }
    pixels[outStart + i] = val;
  }
}

// 24 curated top institutional & enterprise logos (zero duplicates, exact bounding boxes)
const logos = [
  { slug: 'pmo', box: [0, 217, 75, 279] },
  { slug: 'mod', box: [472, 0, 534, 63] },
  { slug: 'mfa', box: [114, 0, 199, 68] },
  { slug: 'moj', box: [623, 328, 674, 391] },
  { slug: 'moh', box: [18, 5, 64, 67] },
  { slug: 'idf', box: [540, 214, 607, 272] },
  { slug: 'isa', box: [312, 327, 383, 391] },
  { slug: 'police', box: [322, 222, 378, 274] },
  { slug: 'edu', box: [456, 114, 502, 176] },
  { slug: 'mot', box: [248, 119, 311, 167] },
  { slug: 'housing', box: [351, 8, 433, 63] },
  { slug: 'agri', box: [244, 4, 305, 65] },
  { slug: 'tourism', box: [798, 336, 886, 375] },
  { slug: 'tax', box: [425, 329, 481, 386] },
  { slug: 'btl', box: [707, 331, 758, 384] },
  { slug: 'piba', box: [527, 329, 583, 389] },
  { slug: 'iaa', box: [128, 440, 264, 483] },
  { slug: 'lapam', box: [677, 443, 742, 491] },
  { slug: 'tau', box: [835, 112, 887, 158] },
  { slug: 'tlv', box: [800, 440, 888, 495] },
  { slug: 'jerusalem', box: [739, 214, 791, 279] },
  { slug: 'parks', box: [440, 427, 503, 488] },
  { slug: 'rashut2', box: [408, 224, 504, 271] },
  { slug: 'pais', box: [9, 328, 71, 390] }
];

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const CANVAS_W = 160;
const CANVAS_H = 84;

for (const item of logos) {
  const pad = 2;
  const x0 = Math.max(0, item.box[0] - pad);
  const y0 = Math.max(0, item.box[1] - pad);
  const x1 = Math.min(width - 1, item.box[2] + pad);
  const y1 = Math.min(height - 1, item.box[3] + pad);

  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const outW = Math.max(CANVAS_W, cw + 16);
  const outH = Math.max(CANVAS_H, ch + 12);

  // Fill uniform canvas with pure crisp white (#FFFFFF)
  const out = Buffer.alloc(outW * outH * 4, 255);
  const offsetX = Math.floor((outW - cw) / 2);
  const offsetY = Math.floor((outH - ch) / 2);

  for (let yy = 0; yy < ch; yy++) {
    for (let xx = 0; xx < cw; xx++) {
      const srcIdx = ((y0 + yy) * width + (x0 + xx)) * bpp;
      let r = pixels[srcIdx];
      let g = pixels[srcIdx + 1];
      let b = pixels[srcIdx + 2];

      // Clean JPEG white-background halo noise so it blends seamlessly with white card
      if (r >= 246 && g >= 246 && b >= 246) {
        r = 255;
        g = 255;
        b = 255;
      }

      const dstIdx = ((offsetY + yy) * outW + (offsetX + xx)) * 4;
      out[dstIdx] = r;
      out[dstIdx + 1] = g;
      out[dstIdx + 2] = b;
      out[dstIdx + 3] = 255;
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, `${item.slug}.png`), encodePng(outW, outH, out));
}

console.log(`Sliced ${logos.length} clean uniform client logos into ${OUT_DIR}`);
