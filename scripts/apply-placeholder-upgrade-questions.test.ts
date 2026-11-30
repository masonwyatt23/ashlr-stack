import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const doc = readFileSync(
  new URL("../docs/apply-placeholder-upgrade-questions.md", import.meta.url),
  "utf8",
);

test("upgrade questions identify the historical marker as unusable and never written", () => {
  const text = doc.replace(/\s+/g, " ");
  expect(text).toContain("Was the historical placeholder a usable credential?");
  expect(text).toMatch(/`TODO_STACK_APPLY` was a marker, not a usable credential/);
  expect(text).toMatch(/tried to write it for each declared secret, but every attempt failed/);
  expect(text).toContain("those attempts wrote no placeholder");
});

test("upgrade questions tell readers how to check their installed CLI and fill missing names", () => {
  const [, afterUpgrade = ""] = doc.split(/^## What should I check after upgrading\?[ \t]*\r?$/m);
  const guidance = afterUpgrade.split(/^## /m)[0].replace(/\s+/g, " ");

  expect(guidance).toContain("`stack --version`");
  expect(guidance).toContain("`stack apply --help`");
  expect(guidance).toContain("`phantom list --json` to check secret names");
  expect(guidance).toMatch(/`phantom add <NAME>`[^.]*enter the real value when prompted/);
});
