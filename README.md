![AgroSalt — issiqxona uchun Telegram Mini App](cover.svg)

# AgroSalt

Fermer **“Suv kerakmi?”** deb so‘raydi. Ko‘chat tuproq namligini aytib, nimani tekshirish kerakligini tushuntiradi. AgroSalt issiqxona datchiklarining ko‘rsatkichlarini o‘zbekcha suhbatga aylantiradi.

**Prototip** · Node.js 22+ · JavaScript · Telegram Bot · GitHub Pages

[Demoni ochish yo‘riqnomasi](#demo) · [Telegram bot](#telegram) · [Testlar](#testlar)

## Demo

ZIPni ochib, `docs/index.html` faylini brauzerda ishga tushiring. Demo internetsiz ishlaydi. Kompyuter va telefon uchun alohida ekran tartibi mavjud.

### Bir daqiqalik namoyish

1. **Hozirgi holat** oynasida havo namligi 36% ekanini ko‘rsating. Kartani bosib, 06:00 dan 12:00 gacha bo‘lgan yettita o‘lchovni oching.
2. **Quruq tuproq** ssenariysini tanlang. **Suhbat** oynasida “Suv kerakmi?” deb yozing. Ko‘chat 24% namlikni aytib, ildiz atrofini tekshirishni so‘raydi.
3. **Issiq kun** rejimiga o‘ting. 34 °C da xabar shamollatish tizimiga qaratiladi.
4. **Mo‘tadil sharoit** rejimida “Ildiz signali” tugmasini bosing. Ko‘chat signalni talqin qilish uchun kalibrlash kerakligini tushuntiradi.

## GitHub Pages

1. GitHub’da bo‘sh `agrosalt` repozitoriysini yarating. ZIPdan chiqarilgan papka ichidagi fayllarni joylang. README.md va docs birinchi darajada turishi kerak.
2. GitHub Desktop orqali joylashda mavjud papka ichida Git repozitoriy yarating, fayllarni commit qiling va **Publish repository** ni tanlang. Bu usulda oldindan bo‘sh repozitoriy yaratish shart emas.
3. **Settings → Pages → Deploy from a branch → main → /docs → Save** ni tanlang.
4. Sayt tayyor bo‘lgach, **Visit site** manzilini repozitoriyning **About → Website** maydoniga qo‘ying. Namoyish uchun shu havolani ulashing.

## Telegram

Bot shaxsiy chatlarda ishlaydi. GitHub Pages veb-ilovani ko‘rsatadi. Bot uchun doim ishlayotgan Node.js jarayoni kerak.

1. [BotFather](https://t.me/BotFather) orqali /newbot buyrug‘i bilan token oling.
2. Loyiha papkasida PowerShell orqali quyidagi buyruqlarni bajaring.

```powershell
Copy-Item .env.example .env
notepad .env
```

3. BOT_TOKEN maydoniga tokenni, APP_URL maydoniga Pages saytingizning to‘liq HTTPS manzilini kiriting. APP_URL bo‘sh qolsa faqat chat ishlaydi. .env faylini GitHub’ga yuklamang.
4. `npm start` buyrug‘ini bajaring va Telegram botga /start yuboring.

## Ma’lumotlar va cheklovlar

| Ko‘rsatkich | Boshlang‘ich qiymat |
|---|---:|
| Tuproq namligi | 61% |
| Havo namligi | 36% |
| Havo harorati | 18.1 °C |
| Tuproq pH | 5.5 |
| Elektr o‘tkazuvchanlik | 632 µS/cm (birlik taxminiy) |
| Yorug‘lik | 768 lx |
| Kumush elektrod signali | 124 mV (sun’iy) |

Ssenariylar va grafiklar namunaviy. Telegram chatida boshlang‘ich qiymatlar ishlatiladi. Mini App ichidagi tanlov Telegram chatiga uzatilmaydi. Javoblar kalit so‘zlar asosida shakllanadi. ESP32 ulanmagan.

35% tuproq namligi, 45% havo namligi va 30 °C chegaralari namoyish uchun tanlangan. Amaliy foydalanishdan avval datchiklarni kalibrlash, EC birligini tekshirish va ekin turiga mos chegaralarni belgilash zarur. Elektrod signali asosida muayyan oziqa yetishmasligi haqida xulosa chiqarilmaydi.

## Kod tuzilishi

| Fayl | Vazifasi |
|---|---|
| [docs/model.js](docs/model.js) | Ikkala interfeys uchun umumiy ma’lumotlar va javob qoidalari |
| [docs/app.js](docs/app.js) | Kartalar, suhbat va tarix |
| [src/bot.js](src/bot.js) | Telegram xabarlarini qabul qilish va Mini App tugmasi |
| [test/model.test.js](test/model.test.js) | Ssenariylar va javoblarni tekshirish |

## Testlar

Node.js 22 yoki yangiroq versiyada `npm test` buyrug‘ini bajaring. Qo‘shimcha paketlar va token talab qilinmaydi. GitHub Actions har bir push va pull request uchun shu tekshiruvni bajarishga sozlangan.
