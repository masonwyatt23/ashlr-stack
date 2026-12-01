import { expect, it } from "bun:test";
import { webhookStubFor } from "../packages/core/src/ai/phantom-wire.ts";

it.each(["stripe", "clerk", "supabase", "github", "unknown"])(
  "places the complete verification reminder between the body read and response for %s",
  (provider) => {
    const lines = webhookStubFor(provider).split("\n");
    const body = lines.indexOf("//   const body = await req.text();");
    const reminder = lines.indexOf(
      "//   // TODO(security): signature verification is NOT implemented here. The",
    );
    const reminderEnd = lines.indexOf("//   // parse, trust, or act on the body.");
    const response = lines.indexOf('//   return new Response("ok", { status: 200 });');

    expect(body).toBeGreaterThanOrEqual(0);
    expect(reminder).toBeGreaterThan(body);
    expect(reminderEnd).toBeGreaterThan(reminder);
    expect(response).toBeGreaterThan(reminderEnd);
  },
);
