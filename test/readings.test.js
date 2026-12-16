const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  scenarios,
  metrics,
  series,
  readReport,
  reply,
} = require("../docs/readings");
const example = require("../docs/example.json");

test("Only simulated scenarios have calculated history", () => {
  const report = readReport(JSON.stringify(example));
  for (let i = 0; i < 6; i++) {
    assert.deepEqual(series(report, i), []);
    assert.deepEqual(series(scenarios[0], i), []);
    for (const scenario of scenarios.slice(1)) {
      const samples = series(scenario, i);
      assert.equal(samples.length, 7);
      assert.equal(samples.at(-1), scenario.values[i]);
    }
  }
  assert.equal(reply("hisobot", report).split("\n").length, 6);
  assert.match(reply("tavsiya", report), /Namuna/);
});
test("Invalid data cannot replace a report", () => {
  for (const values of [
    [],
    [10, 20, 8, 1, 10, 101],
    [10, 20, 15, 2, 3, 4],
    [10, 20, 7, null, 0, 0],
  ]) {
    assert.throws(() => readReport(JSON.stringify({ ...example, values })));
  }
  assert.throws(() => readReport("broken"));
});
for (const scenario of scenarios) {
  test(scenario.label + " — six questions", () => {
    ["suv", "harorat", "ph", "EC", "nur", "havo"].forEach((q, i) => {
      assert.ok(reply(q, scenario).startsWith(metrics[i][0]));
    });
  });
}
test("Silver readings remain optional and require numeric input", () => {
  const parse = (fields) =>
    readReport(JSON.stringify({ ...example, ...fields }));
  assert.match(reply("kumush", parse({})), /kelmadi/);
  assert.match(
    reply("ildiz", parse({ silverMv: 124, referenceMv: 118 })),
    /\+6 mV/,
  );
  assert.match(reply("ildiz", parse({ silverMv: 0, referenceMv: 5 })), /-5 mV/);
  assert.throws(() => parse({ silverMv: "124" }));
  assert.throws(() => parse({ referenceMv: 10 }));
});
test("Plant announces the matching issue or a healthy demo", () => {
  const { greeting, signal } = require("../docs/readings");
  [/Ildizim/, /suv kerak/, /havo quruq/, /Men yaxshiman/].forEach(
    (expected, i) => {
      assert.match(greeting(scenarios[i]), expected);
      assert.match(signal(scenarios[i]), /mV/);
    },
  );
  assert.equal(signal(readReport(JSON.stringify(example))), "Signal olinmagan");
});
test("Specific questions take priority over generic words", () => {
  const prompts = [
    "pH qanday?",
    "Havo namligi qanday?",
    "Qanday o‘g‘it kerak?",
    "Yorug‘lik qanday?",
    "Suv kerakmi?",
    "Harorat qanday?",
    "Ildizim qanday?",
    "Nima qilay?",
    "Hisobot",
  ];
  for (const r of scenarios) {
    const replies = prompts.map((q) => reply(q, r));
    assert.equal(new Set(replies).size, 9);
    assert.match(replies[0], /pH/);
    assert.match(replies[1], /Havo namligi/);
    assert.match(replies[2], /oziqa/);
    assert.match(replies[3], /lx/);
    assert.match(reply("Nega?", r, "Suv kerakmi?"), /Tuproq namligi/);
    assert.match(reply("Havo harorati qanday?", r), /o‘lchanmagan/);
  }
});
