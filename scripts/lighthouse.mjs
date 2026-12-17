import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const target = process.argv[2] ?? process.env.LIGHTHOUSE_URL ?? "http://127.0.0.1:3000";
const outputDir = process.env.LIGHTHOUSE_OUTPUT_DIR ?? "reports/lighthouse";
mkdirSync(outputDir, { recursive: true });

const lighthouseCli = fileURLToPath(
  new URL("../node_modules/lighthouse/cli/index.js", import.meta.url),
);
const result = spawnSync(
  process.execPath,
  [
    lighthouseCli,
    target,
    "--quiet",
    "--chrome-flags=--headless --no-sandbox --disable-gpu --disable-features=SpareRendererForSitePerProcess",
    "--only-categories=performance,accessibility,best-practices,seo",
    "--output=json",
    "--output=html",
    `--output-path=${path.join(outputDir, "home")}`,
  ],
  { stdio: "inherit" },
);

process.exit(result.status ?? 1);
