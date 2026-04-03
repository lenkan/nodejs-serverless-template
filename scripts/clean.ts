import { glob, rm } from "node:fs/promises";

const patterns = ["**/dist", "**/.turbo", "**/.tsbuildinfo", "**/node_modules"];

const paths = await Array.fromAsync(
  glob(patterns, { exclude: (p) => p.includes("node_modules/") }),
);

async function cleanDir(dir: string) {
  await rm(dir, { recursive: true, force: true });
  console.log(`removed ${dir}`);
}

await Promise.all(paths.map(cleanDir));
console.log("Clean complete");
