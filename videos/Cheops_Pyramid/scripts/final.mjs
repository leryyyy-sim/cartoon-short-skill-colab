// usage: node scripts/final.mjs <chunkDir> [from] [to]   full-size silent chunks from ONE bundle; finished chunks are kept on a re-run
import fs from "node:fs"; import path from "node:path";
import { serveUrl, pick, browserExecutable, chromiumOptions } from "./common.mjs";
import { renderMedia } from "@remotion/renderer";
const dir = process.argv[2], from = Number(process.argv[3] ?? 0), to = Number(process.argv[4] ?? 1443); fs.mkdirSync(dir, { recursive: true }); const composition = await pick();
for (let a = from; a < to; a += 120) { const out = path.join(dir, `c_${String(a).padStart(3, "0")}.mp4`); if (fs.existsSync(out)) continue; const t0 = Date.now(), tmp = out.replace("c_", "part_");
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 15, outputLocation: tmp, browserExecutable, chromiumOptions, concurrency: 3, frameRange: [a, Math.min(a + 119, 1442)], timeoutInMilliseconds: 600000, muted: true }); fs.renameSync(tmp, out);
  console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s"); }
process.exit(0);
