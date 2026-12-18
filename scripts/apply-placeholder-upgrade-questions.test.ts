import { expect, test } from "bun:test";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { marked, Parser } from "marked";

const docUrl = new URL("../docs/apply-placeholder-upgrade-questions.md", import.meta.url);

test("upgrade questions identify the historical marker as unusable and never written", () => {
  const doc = readFileSync(join(import.meta.dir, "../docs/apply-placeholder-upgrade-questions.md"), "utf8").replace(
    /\s+/g,
    " ",
  );
  expect(doc).toMatch(/`TODO_STACK_APPLY` was a marker, not a usable credential/);
  expect(doc).toMatch(/tried to write it for each declared secret, but every attempt failed/);
  expect(doc).toContain("those attempts wrote no placeholder");
});

test("upgrade questions distinguish current wiring from the historical attempt", () => {
  const doc = readFileSync(join(import.meta.dir, "../docs/apply-placeholder-upgrade-questions.md"), "utf8").replace(
    /\s+/g,
    " ",
  );
  expect(doc).toMatch(/Current apply wiring checks secret names and reports which are present or missing/);
  expect(doc).toContain("it does not write placeholders or fill in missing values");
  expect(doc).toContain("Provider setup may separately store real credentials");
  expect(doc).toContain("Missing names alone do not make apply fail");
});

function headingAnchors(markdown: string): Set<string> {
  const anchors = new Set<string>();
  const parser = new Parser();
  marked.walkTokens(marked.lexer(markdown), (token) => {
    if (token.type !== "heading") return;

    const base = parser
      .parseInline(token.tokens, parser.textRenderer)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}_ -]/gu, "")
      .replace(/ /g, "-");
    let anchor = base;
    for (let suffix = 1; anchors.has(anchor); suffix++) anchor = `${base}-${suffix}`;
    anchors.add(anchor);
  });
  return anchors;
}

function checkRelativeLinks(markdown: string): { checked: number; broken: string[] } {
  const destinations: string[] = [];
  marked.walkTokens(marked.lexer(markdown), (token) => {
    if (token.type === "link" && token.href && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(token.href)) {
      destinations.push(token.href);
    }
  });

  const broken: string[] = [];
  for (const destination of destinations) {
    const target = new URL(destination, docUrl);
    if (!statSync(target, { throwIfNoEntry: false })?.isFile()) {
      broken.push(`missing file: ${destination}`);
    } else if (target.hash) {
      const anchors = headingAnchors(readFileSync(target, "utf8"));
      if (!anchors.has(decodeURIComponent(target.hash.slice(1)))) {
        broken.push(`missing heading: ${destination}`);
      }
    }
  }
  return { checked: destinations.length, broken };
}

test("every relative link in the upgrade questions resolves to a file and any fragment to a heading", () => {
  const { checked, broken } = checkRelativeLinks(readFileSync(docUrl, "utf8"));
  expect(checked).toBeGreaterThan(0);
  expect(broken).toEqual([]);
});

test("the link check catches missing files and headings while ignoring external links and code", () => {
  const fixture = [
    "[Release][release]",
    "[Checklist](apply-upgrade-check.md#upgrade-check-stack-apply-placeholders)",
    "[Same page](#what-should-i-check-after-upgrading)",
    "[Missing file](missing-upgrade-questions-fixture.md)",
    "[Missing heading](apply-upgrade-check.md#missing-heading)",
    "[Directory](../docs/)",
    "[External](https://example.invalid/missing.md)",
    "`[Code](missing-code-example.md)`",
    "",
    "[release]: ../CHANGELOG.md#021-2026-10-16",
  ].join("\n");

  expect(checkRelativeLinks(fixture)).toEqual({
    checked: 6,
    broken: [
      "missing file: missing-upgrade-questions-fixture.md",
      "missing heading: apply-upgrade-check.md#missing-heading",
      "missing file: ../docs/",
    ],
  });
});
