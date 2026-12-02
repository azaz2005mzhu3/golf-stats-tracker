import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/analyze.js";

const errorMessages = [
  [400, /rejected the request/],
  [401, /provider configuration was rejected/],
  [403, /provider configuration was rejected/],
  [429, /rate-limited or out of credits/],
  [503, /temporarily unavailable/],
  [418, /could not complete the request/]
];

for (const [status, message] of errorMessages) {
  test(`returns a safe, useful error when OpenRouter responds with ${status}`, async () => {
    const originalApiKey = process.env.OPENROUTER_API_KEY;
    const originalFetch = globalThis.fetch;
    process.env.OPENROUTER_API_KEY = "test-key";
    globalThis.fetch = async () => ({ ok: false, status });

    const result = {
      headers: {},
      setHeader(name, value) {
        this.headers[name] = value;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };

    try {
      await handler({ method: "POST", body: { rounds: [{}] } }, result);
      assert.equal(result.statusCode, 502);
      assert.match(result.body.error, message);
      assert.doesNotMatch(result.body.error, /test-key/);
    } finally {
      globalThis.fetch = originalFetch;
      if (originalApiKey === undefined) {
        delete process.env.OPENROUTER_API_KEY;
      } else {
        process.env.OPENROUTER_API_KEY = originalApiKey;
      }
    }
  });
}
