import { describe, expect, it } from "bun:test";
import { webhookStubFor } from "./phantom-wire.ts";

describe("generated webhook verification reminder", () => {
  it.each([
    ["stripe", "stripe.webhooks.constructEvent"],
    ["clerk", "new Webhook(secret).verify(body, headers)"],
    ["supabase", "Supabase's documented webhook scheme"],
    ["github", "x-hub-signature-256"],
    ["other", "provider's documented signature scheme"],
  ])("warns that the %s payload is unverified and explains how to verify it", (provider, hint) => {
    const stub = webhookStubFor(provider);
    const prose = stub.replace(/^[\t /]+/gm, "").replace(/\s+/g, " ");

    expect(stub).toContain("Implement verification first");
    expect(stub).toContain("signature verification is NOT implemented here");
    expect(prose).toContain("`body` is unauthenticated, attacker-controlled input");
    expect(prose).not.toMatch(/\b(?:body|payload)`? is (?:now )?authenticated\b/i);
    expect(stub).toContain(hint);
    expect(stub).toContain("reject missing or invalid signatures");
  });
});
