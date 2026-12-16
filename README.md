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
- Chat bot va Mini App bir xil prototip ma’lumotlaridan boshlaydi. Mini App tanlovi va importi alohida Telegram chatiga uzatilmaydi.
- Tekshiruv uchun Node.js 22+ da `npm test` ni ishga tushiring. Testlar sun’iy javoblardan foydalanadi.

## Gemini yordamchisi

1. [Google AI Studio](https://aistudio.google.com/apikey) orqali kalit yarating. Loyiha kvotalari va xarajatlarni kuzating.
2. Vercel → Settings → Environment Variables ichida Production uchun `GEMINI_API_KEY` va aynan shu botning `BOT_TOKEN` qiymatlarini maxfiy saqlang. Kerak bo‘lsa `GEMINI_MODEL` orqali standart gemini-3.1-flash-lite modelini almashtiring. Redeploy qiling. Kalitlarni docs, GitHub yoki chatga yozmang.
3. BotFather Menu Button manzilini Vercel’dagi HTTPS saytga sozlang. Telegram menyusidan kirib, Suhbat ichida bevosita savol yozing. Telegram sessiyasi 1 soatdan oshsa qayta oching. Oddiy brauzer, GitHub Pages va eski reply keyboard orqali Telegram tasdig‘i bo‘lmasa tayyor javoblar ishlaydi.
4. Alohida Node.js bot jarayonining muhitiga ham `GEMINI_API_KEY` ni kiriting. Yangilangan kod bilan botni qayta ishga tushiring. Telegramda savolni bevosita yozing. Eski /ai buyrug‘i ham ishlaydi. Vercel faqat veb-ilova va /api/chat xizmatini ishlatadi.

Telegramda savol yozilganda Google’ga savol, oltita o‘lchov, manba turi va Mini App’da oldingi Gemini savoli yuboriladi. Telegram imzosi serverda tekshiriladi. Profil va kundalik Google’ga yuborilmaydi. Bir jarayonda daqiqasiga foydalanuvchi uchun 6 ta, umumiy 60 ta so‘rov chegarasi bor. Bir nechta server nusxasi bo‘lsa bu global limit emas. Gemini jamoaning sensor modelidan alohida, natijalari maslahat uchun.

## Kumush elektrod

JSON hisobotining asosiy obyektiga ixtiyoriy `silverMv` va `referenceMv` sonlarini millivoltda qo‘shish mumkin. Ikkinchisi bir xil sharoitda olingan tayanch qiymat. Asosiy oltita qiymatning tartibi o‘zgarmaydi. Farq o‘lchovdan tayanchni ayirish orqali hisoblanadi. Demo uchun **Quruq tuproq** ni tanlang. Bu rejimdagi 124 mV va 118 mV sun’iy qiymatlar. Kalibrlashsiz signal suv yoki oziqa ehtiyojini aniqlamaydi.

Mini App savol bilan birga mavjud signal va tayanchni ham yuboradi. Botda taqdimot o‘lchovlari va alohida belgilangan sun’iy elektrod qiymati ko‘rsatiladi. Ovozli o‘qish uchun qurilmada o‘zbekcha nutq sintezi kerak.

Bosh ekran va suhbat ochilganda o‘simlik holatini darhol aytadi. Demo signal va 118 mV tayanch qiymati namoyish uchun. Prototipda 121 mV, quruq tuproqda 124 mV, quruq havoda 116 mV, mo‘tadil sharoitda 118 mV ko‘rsatiladi. Fayldan yuklangan ma’lumotlarda signal bo‘lmasa sun’iy qiymat qo‘shilmaydi. Demo ogohlantirishlari tuproq harorati 12 °C, tuproq namligi 35% yoki havo namligi 45% dan past bo‘lgan ssenariylar uchun. Bular ekinlar uchun universal chegaralar emas.
