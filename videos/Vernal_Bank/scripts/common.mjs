import fs from "node:fs"; import path from "node:path";
const tmp = path.resolve("remotion-tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { selectComposition } = await import("@remotion/renderer");
export const browserExecutable = process.env.REMOTION_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
export const chromiumOptions = { gl: "swangle" };
// the kit lives outside this folder: resolve three / remotion from this video's node_modules
export const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, modules: [path.resolve("node_modules"), "node_modules"] } }) });
export const pick = (inputProps = {}) => selectComposition({ serveUrl, id: process.env.COMP || "Vernal", browserExecutable, chromiumOptions, inputProps });
