import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const valid = {
  email: "visitor@example.com",
  subject: "A question",
  message: "Hello, this message is long enough.",
};

function post(body: unknown): Promise<Response> {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

describe("contact route", () => {
  const send = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", send);
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("reports success once the mail service accepts the message", async () => {
    expect((await post(valid)).status).toBe(200);
    const sent = JSON.parse(send.mock.calls[0][1].body);
    expect(sent.reply_to).toBe(valid.email);
    expect(sent.text).toContain(valid.message);
  });

  it("reports an error when the mail service refuses or does not answer", async () => {
    send.mockResolvedValueOnce(new Response("{}", { status: 422 }));
    expect((await post(valid)).status).toBe(502);
    send.mockRejectedValueOnce(new Error("offline"));
    expect((await post(valid)).status).toBe(502);
  });

  it("reports an error when no key is set", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await post(valid)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects bots, oversized messages, and broken requests", async () => {
    expect((await post({ ...valid, company: "x" })).status).toBe(400);
    expect((await post({ ...valid, message: "x".repeat(5001) })).status).toBe(
      400,
    );
    expect((await post(null)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });
});
