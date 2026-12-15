import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  console.error("[backup] DATABASE_URL is required.");
  process.exit(1);
}

const outputDir = path.resolve("backups");
await mkdir(outputDir, { recursive: true, mode: 0o700 });

const stamp = new Date()
  .toISOString()
  .replace(/[:.]/g, "-")
  .replace("T", "_")
  .replace("Z", "");
const outputFile = path.join(outputDir, `veltrix-${stamp}.dump`);

console.log(`[backup] Writing custom-format dump to ${outputFile}`);

const child = spawn(
  "pg_dump",
  [
    "--format=custom",
    "--no-owner",
    "--no-privileges",
    "--file",
    outputFile,
    databaseUrl,
  ],
  { stdio: "inherit", shell: false },
);

child.on("error", (error) => {
  console.error(
    "[backup] Could not run pg_dump. Install PostgreSQL client tools and retry.",
    error instanceof Error ? error.message : "",
  );
  process.exit(1);
});

child.on("exit", (code) => {
  if (code === 0) {
    console.log(
      "[backup] Done. Store the dump encrypted offsite; never commit it.",
    );
  }
  process.exit(code ?? 1);
});
