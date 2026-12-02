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

async function callHandler(providerResponse, { apiKey = "test-key" } = {}) {
  const originalApiKey = process.env.OPENROUTER_API_KEY;
  const originalFetch = globalThis.fetch;
  if (apiKey === null) {
    delete process.env.OPENROUTER_API_KEY;
  } else {
    process.env.OPENROUTER_API_KEY = apiKey;
  }
  globalThis.fetch = async (...args) => typeof providerResponse === "function"
    ? providerResponse(...args)
    : providerResponse;

  const result = {
    setHeader() {},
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
    return result;
  } finally {
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalApiKey;
    }
  }
}

test("does not call OpenRouter when the server key is missing", async () => {
  let providerCalled = false;
  const result = await callHandler(async () => {
    providerCalled = true;
    return { ok: true, json: async () => ({}) };
  }, { apiKey: null });

  assert.equal(result.statusCode, 503);
  assert.match(result.body.error, /server is not configured/);
  assert.equal(providerCalled, false);
});

for (const [status, message] of errorMessages) {
  test(`returns a safe, useful error when OpenRouter responds with ${status}`, async () => {
    const result = await callHandler({ ok: false, status });
    assert.equal(result.statusCode, 502);
    assert.match(result.body.error, message);
    assert.doesNotMatch(result.body.error, /test-key/);
  });
}

test("accepts text-block analysis and limits model reasoning", async () => {
  let requestBody;
  const result = await callHandler(async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({
        choices: [{
          finish_reason: "stop",
          message: {
            content: [
              { type: "text", text: "Summary." },
              { type: "text", text: "Practice priority." }
            ]
          }
        }]
      })
    };
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.analysis, "Summary.\nPractice priority.");
  assert.deepEqual(requestBody.reasoning, { effort: "low" });
  assert.equal(requestBody.max_tokens, 1200);
});

test("reports when the provider uses its response limit without analysis text", async () => {
  const result = await callHandler({
    ok: true,
    json: async () => ({
      choices: [{
        finish_reason: "length",
        message: { content: "", reasoning: "internal reasoning" }
      }]
    })
  });

  assert.equal(result.statusCode, 502);
  assert.match(result.body.error, /response limit before producing an answer/);
});
