import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '..', 'src', 'assets');

// CRC32 table for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter none
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// Point-in-segment distance squared for clean vector shapes in normalized 0..64 coords
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// Evaluate pixel color in normalized [0..64, 0..64] space matching favicon.svg
function sampleIcon(u, v) {
  // 1. Rounded square background (#0F172A, radius 13)
  const r = 13;
  const qx = Math.max(Math.abs(u - 32) - (32 - r), 0);
  const qy = Math.max(Math.abs(v - 32) - (32 - r), 0);
  if (Math.hypot(qx, qy) > r) {
    return [0, 0, 0, 0]; // transparent corner
  }

  // Default background: Deep Dark Blue #15325B -> [21, 50, 91, 255]
  let color = [21, 50, 91, 255];

  // 2. Letter "A" in Warm Brand Orange (#F27816 -> [242, 120, 22, 255])
  // Left leg: (13.5, 42.5) -> (22.5, 18.5), Right leg: (22.5, 18.5) -> (31.5, 42.5), Crossbar: (16.8, 34.5) -> (28.2, 34.5)
  const inABounds = v >= 16 && v <= 44.5 && u >= 9.5 && u <= 35.5;
  if (inABounds) {
    const dLeft = distToSegment(u, v, 13.5, 42.2, 22.4, 18.5);
    const dRight = distToSegment(u, v, 22.6, 18.5, 31.5, 42.2);
    const dBar = v >= 32.1 && v <= 36.7 && u >= 16.5 && u <= 28.5 ? 0 : 99;
    const topCap = v >= 16 && v <= 20.5 && u >= 19.6 && u <= 25.4 ? 0 : 99;
    if ((dLeft <= 2.95 || dRight <= 2.95 || dBar === 0 || topCap === 0) && v >= 16 && v <= 44) {
      color = [242, 120, 22, 255];
    }
  }

  // 3. Letter "T" in Crisp White (#FFFFFF -> [255, 255, 255, 255])
  const inTTop = u >= 35.5 && u <= 56 && v >= 16 && v <= 21.6;
  const inTStem = u >= 42.7 && u <= 48.9 && v >= 16 && v <= 44;
  if (inTTop || inTStem) {
    color = [255, 255, 255, 255];
  }

  // 4. Warm Orange Swoosh underneath (#F27816)
  // Smooth arc from u=15..53 around v = 50 + 2.6 * sin((u-15)/38 * PI)
  if (u >= 14.5 && u <= 53.5) {
    const t = (u - 14.5) / 39;
    const centerV = 49.4 + 3.0 * Math.sin(t * Math.PI);
    const halfThick = 1.9 * Math.sin(t * Math.PI * 0.92 + 0.12);
    if (Math.abs(v - centerV) <= halfThick) {
      color = [242, 120, 22, 255];
    }
  }

  return color;
}

function renderSupersampledPng(size) {
  const ss = 4; // 4x4 supersampling for crisp anti-aliased edges
  const buf = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const u = ((x + (sx + 0.5) / ss) / size) * 64;
          const v = ((y + (sy + 0.5) / ss) / size) * 64;
          const [sr, sg, sb, sa] = sampleIcon(u, v);
          const alphaNorm = sa / 255;
          r += sr * alphaNorm;
          g += sg * alphaNorm;
          b += sb * alphaNorm;
          a += sa;
        }
      }
      const samples = ss * ss;
      const outA = Math.round(a / samples);
      const idx = (y * size + x) * 4;
      if (outA > 0) {
        const totalAlphaNorm = a / 255;
        buf[idx] = Math.min(255, Math.round(r / totalAlphaNorm));
        buf[idx + 1] = Math.min(255, Math.round(g / totalAlphaNorm));
        buf[idx + 2] = Math.min(255, Math.round(b / totalAlphaNorm));
        buf[idx + 3] = outA;
      }
    }
  }

  return encodePng(size, size, buf);
}

const png16 = renderSupersampledPng(16);
const png32 = renderSupersampledPng(32);
const png180 = renderSupersampledPng(180);

fs.writeFileSync(path.join(ASSETS_DIR, 'favicon-16x16.png'), png16);
fs.writeFileSync(path.join(ASSETS_DIR, 'favicon-32x32.png'), png32);
fs.writeFileSync(path.join(ASSETS_DIR, 'apple-touch-icon.png'), png180);

// Pack 16x16 & 32x32 PNGs into standard multi-size favicon.ico
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2); // ICO type
icoHeader.writeUInt16LE(2, 4); // 2 images

const entry1 = Buffer.alloc(16);
const entry2 = Buffer.alloc(16);
const offset1 = 6 + 32;
const offset2 = offset1 + png16.length;

entry1[0] = 16; entry1[1] = 16; entry1[2] = 0; entry1[3] = 0;
entry1.writeUInt16LE(1, 4); entry1.writeUInt16LE(32, 6);
entry1.writeUInt32LE(png16.length, 8); entry1.writeUInt32LE(offset1, 12);

entry2[0] = 32; entry2[1] = 32; entry2[2] = 0; entry2[3] = 0;
entry2.writeUInt16LE(1, 4); entry2.writeUInt16LE(32, 6);
entry2.writeUInt32LE(png32.length, 8); entry2.writeUInt32LE(offset2, 12);

const icoBuf = Buffer.concat([icoHeader, entry1, entry2, png16, png32]);
fs.writeFileSync(path.join(ASSETS_DIR, 'favicon.ico'), icoBuf);

console.log('Generated crisp favicons: favicon.ico, favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png');
