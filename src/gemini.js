const { metrics, topics, followUp } = require("../docs/readings");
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
  if (!followUp(question)) previous = "";
  const focus = topics(previous || question);
  const indices = {
    water: 0,
    temp: 1,
    airTemp: 1,
    ph: 2,
    ec: 3,
    feed: 3,
    light: 4,
    air: 5,
  };
  const all =
    !focus.length || focus.some((k) => ["report", "state", "leaf"].includes(k));
  const readings = metrics.flatMap(([name, unit], i) =>
    all ||
    focus.some((k) => indices[k] === i) ||
    (i === 2 && focus.includes("feed"))
      ? [[name, values[i], unit]]
      : [],
  );
  if (all || focus.includes("silver")) {
    if (silverMv !== undefined)
      readings.push(["Kumush elektrod", silverMv, "mV"]);
    if (referenceMv !== undefined)
      readings.push(["Tayanch", referenceMv, "mV"]);
  } else source = source.split(",")[0];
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
                text: "AgroSalt ko‘chati sifatida o‘zbek tilida tabiiy gapir. Faqat question maydonidagi oxirgi savolga javob ber. previous faqat davom savolini anglash uchun. Avval savolga to‘g‘ridan-to‘g‘ri javob ber, so‘ng mavzuga mos bitta amaliy qadam ayt. Salomlashuvga qisqa javob ber. Umumiy holatni faqat so‘ralsa sharhla. Har javobni bir xil ibora bilan boshlama. Aloqasiz harorat, kumush, suv yoki boshqa o‘lchovlarni sanama. Havo harorati berilmagan. Tuproq harorati va havo namligini farqla. Qiymatlar jonli emas. Sun’iy kumush signalini faqat so‘ralsa demo deb izohla. EC yoki elektroddan aniq oziqa, kasallik, suv yoki doza chiqarma. Noaniq savolga bitta aniqlashtiruvchi savol ber. Markdown ishlatma. Faqat issiqxona va o‘simlik mavzusida qol.",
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
