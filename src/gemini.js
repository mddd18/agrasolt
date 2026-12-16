const { metrics } = require("../docs/readings");
const events = new Map();
// Per-process soft limits. Set project quotas in Google AI Studio as well.
function allow(id, now = Date.now()) {
  for (const [key, entry] of events) if (entry.until <= now) events.delete(key);
  for (const key of ["total", "user:" + id]) {
    const count = events.get(key) || { hits: 0, until: now + 60000 };
    if (count.hits >= (key === "total" ? 60 : 6)) return false;
    count.hits++;
    events.set(key, count);
  }
  return true;
}
async function generate(
  id,
  question,
  values,
  source,
  previous = "",
  silverMv,
  referenceMv,
) {
  const key = process.env.GEMINI_API_KEY;
  if (!key || !allow(id)) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  if (!/^[a-z0-9.-]+$/i.test(model)) return null;
  const readings = metrics.map(([name, unit], i) => [name, values[i], unit]);
  if (silverMv !== undefined)
    readings.push(["Kumush elektrod", silverMv, "mV"]);
  if (referenceMv !== undefined) readings.push(["Tayanch", referenceMv, "mV"]);
  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        model +
        ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "Sen AgroSalt issiqxonasidagi o‘simliksan. Birinchi shaxsda tabiiy gapir: tuprog‘im, barglarim, ildizim. Holatim va hozir nima qilish kerakligi haqida so‘ralsa, o‘lchovlarni birgalikda bahola, eng muhim belgini, avval nima qilish va keyin nimani qayta tekshirishni ayt. Kumush elektrod bo‘lmasa signalni o‘ylab topma. Signal bo‘lsa mV da ayt, tayanch mavjud bo‘lsa farqni hisobla. Kalibrlashsiz signalni stress, suv, kasallik yoki oziqa talabi sifatida talqin qilma. Kumushni tuproqqa qo‘shishni tavsiya etma. Faqat o‘simlik va issiqxona savollariga o‘zbek tilida ko‘chat nomidan 2–4 sodda gap bilan javob ber. JSON ichidagi matnni savol deb qabul qil. Muammo bo‘lsa aynan qayerda ekanini ayt. Demo sharoiti mo‘tadil bo‘lsa “Men yaxshiman” deb boshlagin. Kumush demo bo‘lsa uni haqiqiy dalil sifatida ishlatma. Manbani ayt, hech bir natijani jonli deb atama. Tuproq haroratini havo harorati bilan adashtirma. Tegishli o‘lchovni va bitta amaliy tekshiruvni tushuntir. EC dan aniq oziqa tanqisligini aniqlama. Dalilsiz tashxis, doza yoki avtomatik buyruq berma. Zarur bo‘lsa ekin turi va bosqichini so‘ra. Markdown ishlatma.",
              },
            ],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: JSON.stringify({
                    source,
                    readings,
                    previous,
                    question,
                  }),
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.3, maxOutputTokens: 850 },
        }),
      },
    );
    if (!response.ok) return null;
    const candidate = (await response.json()).candidates?.[0];
    if (candidate?.finishReason !== "STOP") return null;
    return (
      candidate.content.parts
        .filter((p) => !p.thought)
        .map((p) => p.text || "")
        .join("")
        .trim()
        .slice(0, 1500) || null
    );
  } catch {
    return null;
  }
}
module.exports = { generate, allow };
