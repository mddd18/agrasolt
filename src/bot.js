const { respond } = require("./assistant");
const { BOT_TOKEN, APP_URL } = process.env;
if (!BOT_TOKEN)
  throw Error("BOT_TOKEN kiritilmagan. README.md faylini oching.");
if (APP_URL && !/^https:\/\//.test(APP_URL))
  throw Error("APP_URL HTTPS bo‘lishi kerak");
async function api(method, body) {
  const r = await fetch(
    "https://api.telegram.org/bot" + BOT_TOKEN + "/" + method,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(40000),
    },
  );
  const j = await r.json();
  if (!j.ok) throw Error(j.error_code);
  return j.result;
}
async function run() {
  let offset = 0;
  const keyboard = [
    ["Holat", "Suv kerakmi?"],
    ["Havo namligi", "Harorat"],
    ["pH", "EC", "Yorug‘lik"],
    ["Yorug‘lik", "Nima kerak?"],
    ["Ildiz signali"],
  ];
  while (true)
    try {
      for (const u of await api("getUpdates", {
        offset,
        timeout: 25,
      })) {
        offset = u.update_id + 1;
        let m = u.message;
        if (m?.chat.type !== "private" || !m.text) continue;
        await api("sendMessage", {
          chat_id: m.chat.id,
          text: await respond(m.chat.id, m.text),
          reply_markup:
            APP_URL && m.text.startsWith("/start")
              ? {
                  inline_keyboard: [
                    [{ text: "Issiqxonani ochish", web_app: { url: APP_URL } }],
                  ],
                }
              : {
                  keyboard,
                  resize_keyboard: true,
                },
        });
      }
    } catch (e) {
      console.log("Telegram bilan aloqa xatosi", Number(e.message) || "");
      await new Promise((r) => setTimeout(r, 5000));
    }
}
run();
