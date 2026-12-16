# AgroSalt · O‘simlikning ovozi

[Telegram botni ochish](https://t.me/agrosolt_bot) · [Hisobot namunasi](docs/example.json)

Fermer issiqxonadagi oltita o‘lchovni ko‘radi, o‘zbekcha savol beradi va qayta tekshirgan natijasini izoh bilan saqlaydi.

## Bir daqiqalik namoyish

1. Brauzerda `docs/index.html` faylini oching. **Prototip** oynasida taqdimotdagi bir martalik o‘lchovlar ko‘rinadi. Tuproq harorati 7,6 °C, havo namligi 40%.
2. Yuqoridagi **Prototip** tugmasini bosib, **Quruq tuproq** ssenariysini tanlang. **Suhbat** bo‘limida «Suv kerakmi?» deb so‘rang.
3. Tuproq namligi kartasini bosing. **Tahlil** bo‘limida demo grafigi va oltita qiymatni CSV shaklida olish tugmasi bor.
4. **Kundalik** bo‘limida izoh yozib saqlang. Yozuvlar shu brauzerda qoladi. Qurilmalar orasida sinxronlanmaydi.

## Jamoa modelining natijasini ko‘rsatish

Manba menyusidan **Model hisobotini yuklash** orqali UTF-8 JSON faylini tanlang. Namuna uchun [example.json](docs/example.json) faylidan foydalaning. Fayl 20 KB gacha, xabar 500 belgigacha. Hisobot joriy seans uchun mahalliy o‘qiladi.

| Maydon | Mazmuni |
| --- | --- |
| measuredAt | Vaqt mintaqasi bilan ISO 8601 o‘lchov vaqti |
| values | Tartib bilan tuproq namligi (%), tuproq harorati (°C), pH, EC (µS/cm), yorug‘lik (lx), havo namligi (%) |
| message | Jamoa modelining tayyor tavsiyasi |

Asosiy kartada import qilingan tavsiya o‘z holicha ko‘rinadi. Suhbat tayyor javoblardan foydalanadi. Demo chegaralari namoyish uchun. Bir martalik o‘lchovlar uchun soatlik tarix yaratilmaydi. ESP32 oqimi, serverdagi model va avtomatik bildirishnomalar bu versiyaga ulanmagan.

## Ishga tushirish

- Vercel uchun loyiha ildizini tanlang. `vercel.json` statik fayllarni `docs` ichidan beradi. GitHub Pages uchun `main` va `/docs` ni tanlang.
- Telegramda [BotFather](https://t.me/BotFather) orqali botning Menu Button maydoniga joylangan saytning HTTPS manzilini kiriting.
- Alohida Telegram chat botini ishga tushirish uchun Node.js 22+ kerak. Loyiha ildizida mahalliy `.env` fayliga BOT_TOKEN va APP_URL qiymatlarini alohida satrlarda yozing. Tokenni GitHub’ga yuklamang. `npm start` bilan jarayonni ishga tushiring.
- Chat botining avvalgi namoyish ma’lumotlari `docs/model.js` ichida. Mini App alohida `docs/readings.js` modulidan foydalanadi. Brauzerdagi tanlov yoki import botga uzatilmaydi.
- `npm test` ikkala modulni tokensiz tekshiradi.
