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
  return info + " " + summary(r)[1];
}
function reply(q, r) {
  const input = q.toLowerCase();
  if (/kumush|ildiz|elektrod|signal/.test(input)) return rootAdvice(r);
  if (/holat|hisobot|hamma/.test(input))
    return (
      metrics.map((_, i) => display(r, i)).join("\n") +
      (r.silverMv === undefined
        ? ""
        : "\nKumush elektrod" +
          (scenarios.includes(r) ? " (demo)" : "") +
          " — " +
          signal(r))
    );
  if (/model|tavsiya|nima kerak|nima qil|qanday|salom/.test(input))
    return greeting(r);
  const i = [
    /suv|sug|tuproq nam/,
    /harorat|issiq|sovuq|temp/,
    /ph|kislota/,
    /ec\b|tuz|ozi|g.?it|sho.r|o.tkaz/,
    /yorug|nur|lux|chiroq/,
    /havo|nam/,
  ].findIndex((re) => re.test(input));
  return i < 0
    ? "Suv, harorat, pH, EC, yorug‘lik yoki havo namligi haqida so‘rang."
    : display(r, i) + "\n" + metrics[i][3];
}
if (typeof module !== "undefined")
  module.exports = {
    greeting,
    metrics,
    scenarios,
    readReport,
    summary,
    series,
    reply,
    signal,
  };
