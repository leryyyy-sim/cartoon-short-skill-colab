// usage: node scripts/stills.mjs <outPrefix> <sec,sec,...> [scale]    (PROPS='{"cam":{"pos":[..],"look":[..],"fov":45}}' for any view)
import fs from "node:fs"; import path from "node:path";
import { serveUrl, pick, browserExecutable, chromiumOptions } from "./common.mjs";
import { renderStill } from "@remotion/renderer";
const [prefix, secs, scale = "1"] = process.argv.slice(2); fs.mkdirSync(path.dirname(prefix), { recursive: true });
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {}; const composition = await pick(inputProps);
const q = secs.split(","); const work = async () => { while (q.length) { const s = q.shift(); const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: Math.min(1442, Math.round(Number(s) * 30)), output: `${prefix}${Number(s).toFixed(2).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 92, scale: Number(scale), browserExecutable, chromiumOptions, inputProps, timeoutInMilliseconds: 600000,
    onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 600)); } });
  console.log("still", s, ((Date.now() - t0) / 1000).toFixed(1) + "s"); } };
await Promise.all([work(), work()]); process.exit(0);
