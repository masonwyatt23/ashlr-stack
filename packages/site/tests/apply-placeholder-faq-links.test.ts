import { expect, test } from "bun:test";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { marked } from "marked";

const root = realpathSync(resolve(import.meta.dir, "../../.."));
const faqPath = resolve(root, "docs/apply-placeholder-faq.md");

test("relative links in the apply placeholder FAQ resolve inside the checkout", () => {
  const targets = new Set<string>();
  marked.walkTokens(marked.lexer(readFileSync(faqPath, "utf8")), (token) => {
    if (token.type === "link" && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(token.href)) {
      targets.add(token.href);
    }
  });
  expect(targets.size).toBeGreaterThan(0);

  for (const href of targets) {
    const target = decodeURIComponent(href.split(/[?#]/, 1)[0]);
    const path = target ? resolve(dirname(faqPath), target) : faqPath;
    expect(existsSync(path), `broken link in apply-placeholder-faq.md: ${href}`).toBe(true);
    const fromRoot = relative(root, realpathSync(path));
    expect(
      isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`),
      `link leaves the checkout: ${href}`,
    ).toBe(false);
  }
});
