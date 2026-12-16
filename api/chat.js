const { createHmac, timingSafeEqual } = require("node:crypto");
const { generate } = require("../src/gemini");
const { readReport, scenarios } = require("../docs/readings");

function telegramUser(raw, token) {
  if (!token || typeof raw !== "string" || raw.length > 8192) return;
  const params = new URLSearchParams(raw);
  const hash = params.get("hash");
  if (!/^[a-f0-9]{64}$/.test(hash || "")) return;
  params.delete("hash");
  params.sort();
  const msg = Array.from(params, ([key, val]) => key + "=" + val).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const expected = createHmac("sha256", secret).update(msg).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex"))) return;
  const age = Date.now() / 1000 - Number(params.get("auth_date"));
  if (!Number.isFinite(age) || age > 3600 || age < -30) return;
  try {
    const { id } = JSON.parse(params.get("user"));
    if (Number.isSafeInteger(id) && id > 0) return id;
  } catch {
    return;
  }
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status) => res.status(status).json({ available: false });
  if (req.method !== "POST") return fail(405);
  if (!req.headers["content-type"]?.startsWith("application/json"))
    return fail(415);
  if (Number(req.headers["content-length"]) > 16000) return fail(413);
  const {
    initData,
    question,
    previous = "",
    scenario,
    values,
  } = req.body || {};
  const id = telegramUser(initData, process.env.BOT_TOKEN);
  if (!id) return fail(401);
  if (!process.env.GEMINI_API_KEY) return fail(503);
  if (question === undefined) return res.status(200).json({ available: true });
  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 240 ||
    typeof previous !== "string" ||
    previous.length > 240 ||
    !Number.isInteger(scenario)
  )
    return fail(400);
  let reading = scenarios[scenario];
  if (scenario === -1) {
    try {
      reading = readReport(
        JSON.stringify({
          values,
          silverMv: req.body.silverMv,
          referenceMv: req.body.referenceMv,
          measuredAt: new Date().toISOString(),
          message: "Import",
        }),
      );
    } catch {
      return fail(400);
    }
  }
  if (!reading) return fail(400);
  const answer = await generate(
    id,
    question,
    reading.values,
    scenario < 0
      ? "Fayldan olingan o‘lchov"
      : scenario === 0
        ? "Prototip, kumush signali va tayanch sun’iy demo"
        : "Demo",
    previous,
    reading.silverMv,
    reading.referenceMv,
  );
  if (!answer) return fail(503);
  return res.status(200).json({ answer });
};
