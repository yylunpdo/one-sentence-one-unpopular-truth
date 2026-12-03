// One Sentence, One Unpopular Truth — make.fun entry.
// Node 22 stdlib-only. Writes a single brutally honest sentence to
// $MAKEFUN_OUTPUT_DIR/entry.txt (no trailing newline) and verifies it
// against the gate: UTF-8 text, 1-200 characters, not only whitespace.
// Resume note: entry text is fixed by the brief; this edit only adds
// a one-sentence gate assertion and a readback length check below.
import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Most people don't want the truth, they want a nicer lie that lets them keep doing nothing.";

function outputDir(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  if (env !== undefined && env.trim().length > 0) {
    return env;
  }
  return join(import.meta.dirname, "output");
}

function main(): void {
  const length = [...ENTRY].length;
  if (length < 1 || length > 200) {
    throw new Error(`entry length ${length} is outside the 1-200 character gate`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  // Gate assertion: exactly one sentence — a single trailing period,
  // no newline, no second sentence hiding after a full stop.
  if (ENTRY.includes("\n") || ENTRY.split(".").filter(Boolean).length !== 1) {
    throw new Error("entry must be exactly one sentence");
  }

  const dir = outputDir();
  // mkdirSync recursive is a no-op when the directory already exists;
  // /output is a mount point, so only its contents are cleared, never
  // the directory itself.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }

  const target = join(dir, "entry.txt");
  // No trailing newline: the file holds exactly the one sentence, so
  // its byte length equals the sentence length the gate measures.
  writeFileSync(target, ENTRY, "utf8");

  const back = readFileSync(target, "utf8");
  if (back !== ENTRY) {
    throw new Error("readback mismatch: entry.txt does not match the entry");
  }
  console.log(`wrote entry.txt (${length} characters, 1 sentence)`);
}

main();
