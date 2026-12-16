const { generate } = require("./gemini");
const { scenarios, reply, greeting } = require("../docs/readings");
const prototype = scenarios[0];
const notice =
  "Savolingiz va 6 ta prototip o‘lchovi Google’ga yuboriladi. Shaxsiy ma’lumot kiritmang.";
async function respond(id, text) {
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
  const answer = await generate(
    id,
    q,
    prototype.values,
    "Prototip, kumush signali va tayanch sun’iy demo",
    "",
    prototype.silverMv,
    prototype.referenceMv,
  );
  if (answer) return "🌱 AgroSalt · Prototip\n" + answer;
  return "🌱 Prototip · Tayyor javob\n" + reply(q, prototype);
}
module.exports = { respond };
