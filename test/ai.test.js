const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const handler = require("../api/chat");
const { respond } = require("../src/assistant");
const { allow } = require("../src/gemini");
process.env.BOT_TOKEN = "testtoken";
process.env.GEMINI_API_KEY = "fake-key";
function sign(age = 0) {
  const user = JSON.stringify({ id: 321, first_name: "HiddenName" });
  const time = Math.floor(Date.now() / 1000) - age;
  const key = crypto
    .createHmac("sha256", "WebAppData")
    .update("testtoken")
    .digest();
  const hash = crypto
    .createHmac("sha256", key)
    .update("auth_date=" + time + "\nuser=" + user)
    .digest("hex");
  return new URLSearchParams({ user, auth_date: time, hash }).toString();
}
async function run(body) {
  const res = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      this.data = data;
    },
  };
  await handler(
    { method: "POST", headers: { "content-type": "application/json" }, body },
    res,
  );
  return res;
}
test("Reject missing, stale and modified signatures", async () => {
  for (const initData of ["", sign(7200), sign() + "x"])
    assert.equal((await run({ initData })).code, 401);
});
test("Authenticated availability and validation", async () => {
  const initData = sign();
  assert.equal((await run({ initData })).data.available, true);
  assert.equal(
    (await run({ initData, question: "x", scenario: -1, values: [33] })).code,
    400,
  );
  assert.equal(
    (await run({ initData, question: "x".repeat(241), scenario: 1 })).code,
    400,
  );
});
test("Only readings and question reach Gemini", async (t) => {
  let body;
  t.mock.method(global, "fetch", async (_, options) => {
    body = options.body;
    return Response.json({
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "Test answer" }] } },
      ],
    });
  });
  const r = await run({
    initData: sign(),
    scenario: 0,
    question: "suv?",
    notes: "secretNote",
  });
  assert.equal(r.data.answer, "Test answer");
  assert.match(body, /71/);
  assert.doesNotMatch(body, /663|7\.6/);
  assert.doesNotMatch(body, /secretNote|HiddenName|fake-key|testtoken/);
  assert.match(await respond(9, "suv?"), /Test answer/);
});
test("Fallback for unavailable API and missing key", async (t) => {
  t.mock.method(
    global,
    "fetch",
    async () => new Response("fail", { status: 429 }),
  );
  assert.match(await respond(19, "/ai suv?"), /Tayyor javob/);
  delete process.env.GEMINI_API_KEY;
  assert.equal((await run({ initData: sign() })).code, 503);
  assert.match(await respond(1, "suv"), /71/);
});
test("Per-user window resets", () => {
  for (let i = 0; i < 6; i++) assert.ok(allow(404, 1000));
  assert.ok(!allow(404, 1001));
  assert.ok(allow(404, 62000));
});
test("Repeated provider output on unrelated questions falls back to the topic", async (t) => {
  process.env.GEMINI_API_KEY = "fake";
  t.mock.method(global, "fetch", async () =>
    Response.json({
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "Same reply" }] } },
      ],
    }),
  );
  assert.match(await respond(667, "Suv kerakmi?"), /Same reply/);
  assert.match(await respond(667, "Yorug‘lik qanday?"), /746/);
});
test("Both chat paths pass relevant numbers without source labels", async (t) => {
  process.env.GEMINI_API_KEY = "fake";
  const requests = [];
  t.mock.method(global, "fetch", async (_, options) => {
    requests.push(options.body);
    return Response.json({
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "OK" }] } },
      ],
    });
  });
  await run({ initData: sign(), question: "Kumush signali?", scenario: 1 });
  await respond(717, "Kumush signali?");
  assert.equal(requests.length, 2);
  for (const body of requests)
    assert.doesNotMatch(body, /demo|prototip|source|scenario|quruq tuproq/i);
  assert.match(requests[0], /124/);
  assert.match(requests[1], /121/);
});
