const fs = require('node:fs');
const path = require('node:path');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const name = fs.readdirSync(inputDir).find((entry: string) => entry.endsWith('.in'));
if (name !== undefined) {
  const buf: Buffer = fs.readFileSync(path.join(inputDir, name));
  const out = Buffer.allocUnsafe(buf.length);
  let w = 0;
  let lineHas = false; // a non-blank byte has been seen on this line
  let pending = false; // a blank run after content, kept only if more content follows
  const n = buf.length;

  for (let i = 0; i < n; i++) {
    const b = buf[i];
    if (b > 0x20) {
      // Fast path: ordinary byte (incl. UTF-8 multibyte bytes, all >= 0x80).
      if (pending) {
        out[w++] = 0x20;
        pending = false;
      }
      lineHas = true;
      out[w++] = b;
    } else if (b === 0x20 || b === 0x09) {
      if (lineHas) pending = true;
    } else if (b === 0x0a) {
      pending = false;
      lineHas = false;
      out[w++] = b;
    } else {
      if (pending) {
        out[w++] = 0x20;
        pending = false;
      }
      lineHas = true;
      out[w++] = b;
    }
  }

  fs.writeFileSync(path.join(outputDir, name.slice(0, -3) + '.out'), out.subarray(0, w));
}
