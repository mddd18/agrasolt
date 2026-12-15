const data = [[61, 36, 18.1, 5.5, 632, 768, 124], [24, 48, 23, 5.8, 710, 8300, 92], [54, 29, 34, 6, 675, 18500, 156], [62, 65, 23, 6.1, 650, 12600, 118]];
const names = ['Tuproq namligi', 'Havo namligi', 'Havo harorati', 'Tuproq pH', 'Elektr o‘tkazuvchanlik', 'Yorug‘lik', 'Ildiz signali'];
const units = ['%', '%', '°C', '', 'µS/cm', 'lx', 'mV'];
function answer(q, s = 0) {
  let d = data[s],
    v = i => d[i] + ' ' + units[i];
  q = q.toLowerCase();
  let soil = 'Tuprog‘im namligi ' + v(0) + '. ' + (d[0] < 35 ? 'Ildizim atrofini tekshiring. Quruq bo‘lsa, sug‘orish rejasini ko‘rib chiqing.' : 'Sug‘orishdan oldin ildizim atrofidagi namlikni tekshiring.');
  let air = 'Havo namligi ' + v(1) + '. ' + (d[1] < 45 ? 'Havo men uchun biroz quruq. Namlikni yana bir marta o‘lchab ko‘ring.' : 'Namlik demo chegarasida.');
  let temp = 'Harorat ' + v(2) + '. ' + (d[2] > 30 ? 'Menga issiq. Shamollatish tizimini tekshiring.' : 'Harorat demo chegarasida.');
  if (/holat|start|hisobot/.test(q)) return names.map((n, i) => n + ' — ' + v(i)).join('\n');
  if (/suv|sug|tuproq nam/.test(q)) return soil;
  if (/ildiz|kumush|signal/.test(q)) return 'Kumush elektroddagi namunaviy signal ' + v(6) + '. Kalibrlashsiz bu qiymatdan ehtiyojimni aniqlab bo‘lmaydi.';
  if (/ozi|g.?it|git|ec\b|tuz|o.tkaz/.test(q)) return 'EC ' + v(4) + '. Birligini tekshiring. Qaysi oziqa yetishmasligini bilish uchun alohida tahlil kerak.';
  if (/ph|kislota/.test(q)) return 'Tuprog‘im pH qiymati ' + d[3] + '. Ekin turimga mos me’yor bilan solishtiring.';
  if (/lux|yorug|nur|chiroq/.test(q)) return 'Menga ' + v(5) + ' yorug‘lik tushyapti. O‘lchov vaqtini va soyani tekshiring.';
  if (/harorat|temp|issiq|sovuq/.test(q)) return temp;
  if (/havo|nam/.test(q)) return air;
  return d[0] < 35 ? soil : d[2] > 30 ? temp : d[1] < 45 ? air : 'Hozircha suv, harorat va havo namligi demo chegaralarida. Ildizim yoki yorug‘lik haqida so‘rashingiz mumkin.';
}
if (typeof module !== "undefined") module.exports = {
  answer,
  data,
  names,
  units
};
