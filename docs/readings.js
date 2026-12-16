// Order: soil moisture, soil temperature, pH, EC, light, air humidity.
const metrics = [
  [
    "Tuproq namligi",
    "%",
    "drop",
    "Ildiz atrofidagi namlikni yana bir nuqtada tekshiring.",
  ],
  [
    "Tuproq harorati",
    "°C",
    "temp",
    "Datchik chuqurligini tekshirib, o‘lchovni takrorlang.",
  ],
  ["Tuproq pH", "", "flask", "pH datchigi kalibrlanganini tekshiring."],
  [
    "Elektr o‘tkazuvchanlik",
    "µS/cm",
    "bolt",
    "EC ni qayta o‘lchang. EC alohida oziqa yetishmasligini ko‘rsatmaydi.",
  ],
  [
    "Yorug‘lik",
    "lx",
    "sun",
    "Datchik soyada qolmaganini va o‘lchov vaqtini tekshiring.",
  ],
  [
    "Havo namligi",
    "%",
    "wind",
    "Namlikni barglar balandligida qayta o‘lchang.",
  ],
];
const scenarios = [
  {
    label: "Prototip",
    silverMv: 121,
    referenceMv: 118,
    values: [71, 7.6, 6, 663, 746, 40],
    note: "AgroSalt taqdimotidagi bir martalik o‘lchov. Jonli aloqa yo‘q.",
  },
  {
    label: "Quruq tuproq",
    silverMv: 124,
    referenceMv: 118,
    values: [24, 20, 6.1, 710, 8300, 55],
    note: "Sug‘orishdan oldin ildiz atrofini tekshirish mashqi.",
  },
  {
    label: "Quruq havo",
    silverMv: 116,
    referenceMv: 118,
    values: [60, 22, 5.9, 680, 11200, 29],
    note: "Havo va tuproq namligini farqlash mashqi.",
  },
  {
    label: "Mo‘tadil sharoit",
    silverMv: 118,
    referenceMv: 118,
    values: [62, 21, 6.1, 650, 12600, 65],
    note: "O‘lchovlarni solishtirish mashqi.",
  },
];
function readReport(raw) {
  const { values, message, measuredAt, silverMv, referenceMv } =
    JSON.parse(raw);
  const time = Date.parse(measuredAt);
  if (
    (silverMv !== undefined && !Number.isFinite(silverMv)) ||
    (referenceMv !== undefined &&
      (!Number.isFinite(referenceMv) ||
        silverMv === undefined ||
        !Number.isFinite(silverMv - referenceMv))) ||
    !Array.isArray(values) ||
    values.length !== 6 ||
    !values.every(Number.isFinite) ||
    ![0, 5].every((i) => values[i] >= 0 && values[i] <= 100) ||
    values[2] < 0 ||
    values[2] > 14 ||
    values[3] < 0 ||
    values[4] < 0 ||
    !values.every((x) => Math.abs(x) < 1e8) ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 500 ||
    typeof measuredAt !== "string" ||
    !Number.isFinite(time)
  )
    throw Error("Hisobot formati noto‘g‘ri");
  return {
    values,
    silverMv,
    referenceMv,
    message: message.trim(),
    label: "Model hisoboti",
    note: new Date(time).toLocaleString("uz-UZ") + " · Fayldan olingan natija",
  };
}
function summary(r) {
  if (r.message) return ["Model tavsiyasi", r.message, 0];
  const [soil, temp, , , , air] = r.values;
  if (temp < 12)
    return [
      "Ildizim sovqotyapti",
      "Tuprog‘im " +
        String(temp).replace(".", ",") +
        " °C. Havo ham quruq (" +
        air +
        "%). Avval ildizim yonidagi haroratni qayta o‘lchang.",
      1,
    ];
  if (soil < 35)
    return [
      "Menga suv kerak bo‘lishi mumkin",
      "Tuprog‘im namligi " +
        soil +
        "%. Ildizim atrofini tekshiring. Quruq bo‘lsa, sug‘orish tizimini ko‘ring.",
      0,
    ];
  if (air < 45)
    return [
      "Atrofimdagi havo quruq",
      "Havo namligi " +
        air +
        "%, tuprog‘imniki " +
        soil +
        "%. Avval barglarim yonida namlikni qayta o‘lchang.",
      5,
    ];
  return [
    "Men yaxshiman!",
    "Tuprog‘im namligi " +
      soil +
      "%, harorati " +
      temp +
      " °C. Hozircha muammo sezmadim. Odatdagi kuzatuvni davom ettiring.",
    null,
  ];
}
function greeting(r) {
  const [title, detail] = summary(r);
  return title + (title.endsWith("!") ? " " : ". ") + detail;
}
function series(r, i) {
  if (!scenarios.slice(1).includes(r)) return [];
  const changes = [
    [9, 6, 4, 5, 3, 1, 0],
    [-4, -3, -3, -1, -2, -1, 0],
    [0.2, 0.1, 0.2, 0.1, 0, -0.1, 0],
    [-45, -31, -35, -14, -22, -8, 0],
    [-7100, -6200, -4200, -3300, -2400, -650, 0],
    [9, 8, 6, 7, 5, 2, 0],
  ];
  return changes[i].map((x) => +(r.values[i] + x).toFixed(2));
}
function display(r, i) {
  return (
    metrics[i][0] +
    " — " +
    String(r.values[i]).replace(".", ",") +
    " " +
    metrics[i][1]
  );
}
function signal(r) {
  if (r.silverMv === undefined) return "Signal olinmagan";
  const diff = r.silverMv - r.referenceMv;
  return (
    r.silverMv +
    " mV" +
    (r.referenceMv === undefined
      ? ""
      : " · farq " + (diff > 0 ? "+" : "") + Number(diff.toFixed(3)) + " mV")
  );
}
function rootAdvice(r) {
  const info =
    r.silverMv === undefined
      ? "Ildizimdan hali signal kelmadi. Kumush elektrod ulanishini tekshiring."
      : (scenarios.includes(r)
          ? "Ildizimdagi kumush elektrodning demo signali "
          : "Ildizimdagi kumush elektrod signali ") +
        signal(r) +
        ". " +
        (r.referenceMv === undefined
          ? "Taqqoslash uchun tayanch qiymat kerak."
          : "Tayanch qiymat " +
            r.referenceMv +
            " mV. Bir xil sharoitda yana o‘lchang.") +
        " Bu signalning o‘zi suv yoki o‘g‘itga ehtiyojimni aniqlamaydi.";
  return info;
}
function topics(q) {
  const t = q
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const hits = [];
  const add = (key) => hits.push(key);
  if (/hisobot|barcha korsat|hamma (data|olchov|korsat)|barcha malumot/.test(t))
    return ["report"];
  if (/kumush|elektrod|signal|\bmv\b/.test(t)) add("silver");
  if (
    /suv|sugor|sug ar|sugorish|tupro[qg].{0,9}(nam|quru)|chanqa|tomchila/.test(
      t,
    )
  )
    add("water");
  const airTemp = /havo.{0,7}(harorat|temperatur)|havoda necha gradus/.test(t);
  if (airTemp) add("airTemp");
  if (
    (!airTemp || /tupro[qg].{0,8}harorat/.test(t)) &&
    /harorat|issiq(?!xona)|sovuq|sovq|temperatur|gradus|isitish/.test(t)
  )
    add("temp");
  if (/\bph|kislota|ishqor/.test(t)) add("ph");
  if (/\bec\b|tuz|shor|otkazuv|sho‘r/.test(t)) add("ec");
  if (/ogit|oziq|azot|fosfor|kaliy|mineral/.test(t)) add("feed");
  if (/yorug|nur|lux|lyuks|chiroq|lampa|quyosh/.test(t)) add("light");
  if (
    /havo.{0,10}(nam|quru)|barg.{0,10}nam|ventilya|shamollat/.test(t) ||
    (!airTemp && !hits.includes("water") && /havo|namlik/.test(t))
  )
    add("air");
  if (/sargay|sargayish|dog tush|kasal|solib|solyap|hasharot/.test(t))
    add("leaf");
  if (!hits.length && /ildiz|tomir/.test(t)) add("silver");
  if (
    !hits.length &&
    /holat|ahvol|tavsiya|model|nima kerak|nima qil|qandaysan|yaxshi|qalaysan|muammo|yordam kerak/.test(
      t,
    )
  )
    add("state");
  if (!hits.length && /salom|assalom/.test(t)) add("hello");
  return hits;
}
function followUp(q) {
  return (
    topics(q).length === 0 &&
    /^(nega|nima uchun|yana|keyin|qancha|qachon|qanday|buni|uni |shuni|unda |batafsil|tushuntir)/i.test(
      q.trim(),
    )
  );
}
function reply(q, r, previous = "") {
  const keys = topics(followUp(q) && previous ? previous : q);
  const [soil, temp, ph, ec, light, air] = r.values;
  function answer(key) {
    switch (key) {
      case "report":
        return (
          metrics.map((_, i) => display(r, i)).join("\n") +
          (r.silverMv === undefined
            ? ""
            : "\nKumush elektrod" +
              (scenarios.includes(r) ? " (demo)" : "") +
              " — " +
              signal(r))
        );
      case "silver":
        return rootAdvice(r);
      case "water":
        return (
          display(r, 0) +
          "\n" +
          (soil < 35
            ? "Ildizim atrofini tekshiring. Tuproq quruq bo‘lsa, tomchilatgich ishlayotganini ko‘ring."
            : "Avval ildizim yonidagi namlikni boshqa nuqtada ham tekshiring. Bir o‘lchovdan qancha suv kerakligini ayta olmayman.")
        );
      case "airTemp":
        return (
          "Havo harorati o‘lchanmagan. " + temp + " °C — tuprog‘im harorati."
        );
      case "temp":
        return (
          display(r, 1) +
          "\n" +
          (temp < 12
            ? "Ildizim yonidagi harorat past ko‘rinyapti. Datchik chuqurligini tekshirib, yana o‘lchang."
            : "Bu ildizim atrofidagi harorat. Uni ekin turim va o‘sish bosqichimga mos me’yor bilan solishtiring.")
        );
      case "ph":
        return (
          display(r, 2) +
          "\n" +
          (ph < 7
            ? "Tuprog‘im kislotali tomonda."
            : ph > 7
              ? "Tuprog‘im ishqoriy tomonda."
              : "Tuprog‘im neytral.") +
          " pH ni o‘zgartirishdan oldin ekin turimga mos oraliqni tekshiring."
        );
      case "ec":
        return (
          display(r, 3) +
          "\nTuproqdagi erigan tuzlarni baholash uchun bir xil usulda olingan oldingi EC qiymatim bilan solishtiring."
        );
      case "feed":
        return (
          "EC qiymatim " +
          ec +
          " µS/cm, pH esa " +
          ph +
          ". Qaysi oziqa yetishmayotganini bu ikki raqamdan bilib bo‘lmaydi. Oxirgi oziqlantirish va barglarimdagi o‘zgarishlarni tekshiring."
        );
      case "light":
        return (
          display(r, 4) +
          "\nYorug‘likni barglarim balandligida o‘lchang. " +
          light +
          " lx qaysi vaqtda qayd etilgan? Kunlik yorug‘likni baholash uchun vaqt muhim."
        );
      case "air":
        return (
          display(r, 5) +
          "\n" +
          (air < 45
            ? "Atrofimdagi havo quruq ko‘rinyapti. Barglarim yonida namlikni qayta o‘lchang."
            : "Barglarim yonidagi namlikni ertalab va kechqurun solishtiring.")
        );
      case "leaf":
        return "Barglarimdagi o‘zgarish qayerdan boshlandi — pastki barglardami yoki yangi barglardami? Dog‘lar va barg ostini tekshiring. Datchiklarimning o‘zi tashxis uchun yetarli emas.";
      case "state":
        return greeting(r);
      case "hello":
        return "Salom, fermer! Men sizning ko‘chatingizman. Bugun nimani tekshiramiz?";
    }
  }
  return keys.length
    ? keys.map(answer).join("\n\n")
    : "Savolingizni aniqroq tushunishim uchun qaysi ekin va qanday belgi haqida so‘rayotganingizni yozing. Masalan, «Pomidorning pastki barglari sarg‘aydi» deyishingiz mumkin.";
}
if (typeof module !== "undefined")
  module.exports = {
    topics,
    followUp,
    greeting,
    metrics,
    scenarios,
    readReport,
    summary,
    series,
    reply,
    signal,
  };
