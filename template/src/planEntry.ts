import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Cues } from "./types";
import { planFromCues } from "./scenePlan";

/** 分镜规划持久化入口：读 src/cues.json -> 写 src/shots.json（由 scripts/plan.mjs 调用）。 */
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const cuesPath = path.join(root, "src", "cues.json");
const shotsPath = path.join(root, "src", "shots.json");

const raw = fs.readFileSync(cuesPath, "utf-8");
const cues = JSON.parse(raw) as Cues;
const plan = planFromCues(cues);
fs.writeFileSync(shotsPath, JSON.stringify(plan, null, 2) + "\n", "utf-8");

for (const shot of plan.shots) {
  console.log(
    `shot ${shot.id} [${shot.start.toFixed(2)}-${shot.end.toFixed(2)}] ${shot.scene} tags=${shot.tags.join(",")}`,
  );
}
console.log(`分镜完成: ${plan.shots.length} 个镜头, 总时长 ${plan.duration.toFixed(2)}s -> ${shotsPath}`);
