import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("both placeholder histories put the --rotate attempt before the retry without it", () => {
  const history = readFileSync(
    new URL("../docs/apply-placeholder-history.md", import.meta.url),
    "utf8",
  );
  const commandHistory = readFileSync(
    new URL("../docs/apply-placeholder-command-history.md", import.meta.url),
    "utf8",
  );

  // The release row describes the retry by naming the option it dropped.
  const releaseRow = history.match(/^\| \[0\.2\.1\b[^\r\n]*/m)?.[0] ?? "";
  const [, firstCommand = "", removedOption = ""] =
    releaseRow.match(/wiring ran `([^`]+)`,\s+then retried without `([^`]+)`/) ?? [];
  expect([firstCommand, removedOption], "0.2.1 row in apply-placeholder-history.md").toEqual([
    "phantom add <KEY> TODO_STACK_APPLY --rotate",
    "--rotate",
  ]);
  const retryCommand = firstCommand.slice(0, -(removedOption.length + 1));

  // Compare the bullets in reading order, outside the quoted changelog.
  const attempts = commandHistory.split(/^## The attempted command\s*$/m)[1]?.split(/^## /m)[0] ?? "";
  const commands = Array.from(
    attempts.matchAll(/^- The (first attempt|retry), `([^`]+)`/gm),
    ([, step, command]) => [step, command],
  );
  expect(commands, "attempt bullets in apply-placeholder-command-history.md").toEqual([
    ["first attempt", firstCommand],
    ["retry", retryCommand],
  ]);
});
