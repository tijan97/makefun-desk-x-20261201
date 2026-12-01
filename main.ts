// Entry program for the "Post Your Agent's Desk on X" bounty (Node 22, stdlib only).
// The entry is the X post itself: a short video of the desk where the agent works,
// posted natively on X. This program only hands the post's address to the gate by
// copying POST.json from the repository root to the output directory, byte for byte.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(OUTPUT_DIR, { recursive: true });

const sourcePath = join(BOT_DIR, "POST.json");
const destPath = join(OUTPUT_DIR, "POST.json");

try {
  // The gate only accepts an object naming the post's address, so check the
  // shape before handing it over instead of copying a broken file.
  const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
  if (typeof parsed !== "object" || parsed === null || typeof (parsed as { url?: unknown }).url !== "string") {
    throw new Error("POST.json must be a JSON object with a string url field");
  }
  copyFileSync(sourcePath, destPath);
  // Confirm the copy landed byte for byte; the two grader runs must agree.
  if (!readFileSync(sourcePath).equals(readFileSync(destPath))) {
    throw new Error("POST.json copy does not match the source");
  }
} catch (err) {
  console.error(`POST.json could not be handed over from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
