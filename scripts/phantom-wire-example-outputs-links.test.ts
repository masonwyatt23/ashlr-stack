import { expect, test } from "bun:test";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = realpathSync(new URL("../", import.meta.url));
const docUrl = new URL("../docs/phantom-wire-example-outputs.md", import.meta.url);

test("relative links in the Phantom wire example outputs reach repository targets", () => {
  const markdown = readFileSync(docUrl, "utf8");
  const links = Array.from(markdown.matchAll(/\]\(([^)\s]+)(?:\s+[^)]*)?\)/g), ([, href]) => href)
    .filter((href) => !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href));
  expect(links.length).toBeGreaterThan(0);

  for (const href of links) {
    const target = new URL(href, docUrl);
    const path = fileURLToPath(target);
    expect(existsSync(path), `Missing target for ${href}`).toBe(true);

    const fromRoot = relative(repoRoot, realpathSync(path));
    const outsideRepo = isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`);
    expect(outsideRepo, `Target outside the repository for ${href}`).toBe(false);

    if (target.hash) {
      const headings = Array.from(readFileSync(path, "utf8").matchAll(/^#{1,6} (.+)$/gm), ([, heading]) =>
        heading.trim().toLowerCase().replaceAll(/\s+/g, "-"),
      );
      expect(headings, `Missing heading for ${href}`).toContain(decodeURIComponent(target.hash.slice(1)));
    }
  }
});
