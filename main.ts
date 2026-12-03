// Midday edition, Thursday 3 December 2026: copies the broadsheet image
// into the output directory the grader reads, refusing an oversize file.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const edition = "The World Today — Thursday 3 December 2026, midday edition";
const maxBytes = 1024 * 1024;
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const size = statSync(source).size;
if (size > maxBytes) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const target = join(outDir, "entry.png");
mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
const digest = (path: string) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
if (digest(source) !== digest(target)) {
  throw new Error("copied entry.png does not match the source bytes");
}
console.log(`${edition}: entry.png (${size} bytes) written to ${target}`);
