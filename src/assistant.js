const { generate } = require("./gemini");
const { scenarios, reply } = require("../docs/readings");
const prototype = scenarios[0];
async function respond(id, text) {
  if (text.startsWith("/start"))
    return (
      "🌱 AgroSalt · Prototip\n" +
      reply("hisobot", prototype) +
      "\n\nGemini uchun /ai tugmasini bosing. O‘lchovlar jonli emas."
    );
  if (/^\/ai(\s|$)/i.test(text)) {
    const q = text.slice(3).trim();
    if (!q)
      return "Savolingiz va 6 ta prototip o‘lchovi Google Gemini’ga yuboriladi. Shaxsiy ma’lumot yozmang.\n\nMasalan, /ai Pomidorimga hozir suv kerakmi?";
    if (q.length > 240) return "Savolni 240 belgigacha qisqartiring.";
    const answer = await generate(id, q, prototype.values, "Prototip");
    if (answer) return "✦ Gemini · Prototip\n" + answer;
    return "Gemini hozir mavjud emas. Tayyor javob\n" + reply(q, prototype);
  }
  return "🌱 Prototip · Tayyor javob\n" + reply(text, prototype);
}
module.exports = { respond };
