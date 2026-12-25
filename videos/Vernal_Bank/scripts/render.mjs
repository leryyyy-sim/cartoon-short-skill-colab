// usage: node scripts/render.mjs <out.mp4> <scale> <from-to> [concurrency]   (silent chunk; join + voice in scripts/preview.sh)
import path from "node:path"; import fs from "node:fs";
import { serveUrl, pick, browserExecutable, chromiumOptions } from "./common.mjs";
import { renderMedia } from "@remotion/renderer";
const [out, scale, range, conc = "4"] = process.argv.slice(2); fs.mkdirSync(path.dirname(out), { recursive: true });
const composition = await pick(); const t0 = Date.now(); let last = 0;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: out, scale: Number(scale), browserExecutable, chromiumOptions, concurrency: Number(conc), frameRange: range.split("-").map(Number), timeoutInMilliseconds: 600000, muted: true,
  onProgress: ({ renderedFrames: n }) => { if (n - last >= 30) { last = n; console.log(n, ((Date.now() - t0) / 1000 / n).toFixed(2) + " s/frame"); } } });
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s"); process.exit(0);
