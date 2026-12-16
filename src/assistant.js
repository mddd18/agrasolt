const { generate } = require("./gemini");
const {
  scenarios,
  reply,
  greeting,
  topics,
  followUp,
} = require("../docs/readings");
const recent = new Map();
const prototype = scenarios[0];
const notice =
  "Savol, kerak bo‘lsa oldingi savol va tegishli o‘lchovlar Google’ga yuboriladi. Shaxsiy ma’lumot kiritmang.";
async function respond(id, text) {
  if (text.startsWith("/start")) recent.delete(id);
  if (text.startsWith("/start"))
    return (
      "🌱 AgroSalt · Prototip\n" +
      greeting(prototype) +
      "\n\n" +
      reply("hisobot", prototype) +
      "\n\nO‘lchovlar jonli emas. Savolingizni yozing. " +
      notice
    );
  const q = text.replace(/^\/ai(?:\s+|$)/i, "").trim();
  if (!q) return notice + "\nMasalan, pomidorimga suv kerakmi?";
  if (q.length > 240) return "Savolni 240 belgigacha qisqartiring.";
  const now = Date.now();
  for (const [key, item] of recent)
    if (now - item.time > 180000) recent.delete(key);
  const last = recent.get(id);
  const previous = followUp(q) ? last?.question || "" : "";
  const answer = await generate(
    id,
    q,
    prototype.values,
    "Prototip, kumush signali va tayanch sun’iy demo",
    previous,
    prototype.silverMv,
    prototype.referenceMv,
  );
  const duplicate =
    answer &&
    last?.answer === answer &&
    topics(q).length &&
    topics(q).join() !== topics(last.question).join();
  if (recent.size >= 500) recent.delete(recent.keys().next().value);
  recent.set(id, { question: q, answer, time: now });
  if (answer && !duplicate) return "🌱 AgroSalt · Prototip\n" + answer;
  return "🌱 Prototip · Tayyor javob\n" + reply(q, prototype, previous);
}
module.exports = { respond };
