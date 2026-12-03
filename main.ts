// Late edition, Thursday 3 December 2026: copies the broadsheet image
// into the output directory the grader reads, refusing an oversize file
// or one whose PNG header is not the required 1024x1024.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const edition = "The World Today — Thursday 3 December 2026, late edition";
const maxBytes = 1024 * 1024;
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const size = statSync(source).size;
if (size > maxBytes) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}
const header = readFileSync(source).subarray(0, 24);
const isPng = header.subarray(0, 8).equals(
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
);
const width = header.readUInt32BE(16);
const height = header.readUInt32BE(20);
if (!isPng || width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be a 1024x1024 PNG, got ${width}x${height}`);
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
const stories = 32; // 6 illustrated leads + 26 regional wire briefs
console.log(
  `${edition}: ${stories} stories, entry.png ${width}x${height} ` +
    `(${size} bytes, sha256 ${digest(source).slice(0, 12)}…) written to ${target}`,
);
