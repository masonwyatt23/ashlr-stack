import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { webhookStubFor } from "../packages/core/src/ai/phantom-wire.js";

const trustGuide = readFileSync(
  new URL("../docs/phantom-wire-example-trust.md", import.meta.url),
  "utf8",
).replace(/\s+/g, " ");

test("the trust guide identifies the verification reminder as guidance, not verification", () => {
  expect(trustGuide).toContain("verification reminder is guidance for the handler author; it does not implement signature verification");
  expect(trustGuide).toContain("A signature header alone does not authenticate a request");
  expect(trustGuide).toContain("Before deploying a handler or trusting its body, implement and test the provider's signature verification");

  const example = webhookStubFor("stripe");
  expect(example).toContain("TODO(security): signature verification is NOT implemented here.");
  expect(example.split("\n").every((line) => line === "" || line.startsWith("//"))).toBe(true);
});

test("the trust guide and signature review both identify webhook example verification as unimplemented", () => {
  const signatureReview = readFileSync(
    new URL("../docs/phantom-wire-signature-review.md", import.meta.url),
    "utf8",
  ).replace(/\s+/g, " ");

  expect(trustGuide, "phantom-wire-example-trust.md").toContain(
    "it does not implement signature verification.",
  );
  expect(signatureReview, "phantom-wire-signature-review.md").toContain(
    "Webhook signature verification is **not implemented** in these examples:",
  );
});
