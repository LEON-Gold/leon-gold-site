// The ivory silk of the light theme, made from the green one: node design/silk/art/light.mjs   (needs sharp, which Next brings)
import sharp from "sharp";
const dir = import.meta.dirname + "/", STOPS = [[0, [204, 194, 170]], [.10, [226, 217, 196]], [.28, [244, 238, 223]], [.6, [253, 250, 241]], [1, [255, 253, 247]]];
const ramp = Array.from({ length: 256 }, (_, v) => { const x = v / 255; let i = 0; while (i < STOPS.length - 2 && x > STOPS[i + 1][0]) i++; const [a, A] = STOPS[i], [b, B] = STOPS[i + 1], t = (x - a) / (b - a); return A.map((c, k) => Math.round(c + (B[k] - c) * t)); });
for (const n of ["stage", "stage-tall", "stage-far"]) {
  const { data, info } = await sharp(dir + n + ".webp").removeAlpha().raw().toBuffer({ resolveWithObject: true }), out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0, o = 0; i < data.length; i += info.channels, o += 3) { const c = ramp[Math.min(255, Math.round((data[i] * .25 + data[i + 1] * .65 + data[i + 2] * .1) * 1.5))]; out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 88 }).toFile(dir + n + "-light.webp");
}
