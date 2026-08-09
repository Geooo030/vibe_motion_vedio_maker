import { buildSync } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

/** 用 esbuild 打包分镜规划入口并执行，产物 src/shots.json。 */
const outfile = (() => {
  const entry = path.join(root, "src", "planEntry.ts");
  const out = path.join(root, "src", ".plan.mjs");
  buildSync({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node20",
    outfile: out,
    write: true,
    logLevel: "error",
  });
  return out;
})();

try {
  await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);
} finally {
  fs.rmSync(outfile, { force: true });
}
