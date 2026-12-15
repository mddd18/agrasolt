let s = 0,
  page = 0;
const $ = id => document.getElementById(id);
function series(i) {
  let n = data[s][i],
    a = [[5, 4, 3, 2, 3, 1], [8, 6, 7, 4, 2, 3], [-3, -2, -2.2, -1, .4, -.3], [.2, .1, 0, .1, -.1, 0], [-25, -10, -18, 4, -5, 8], [-650, -580, -300, -340, -140, -80], [-8, 6, -4, 3, 9, -3]][i];
  return [...a.map(x => +(n + x).toFixed(1)), n];
}
function graph(i) {
  let a = series(i),
    m = Math.min(...a),
    c = ['#289871', '#368ab8', '#e5913e', '#946bbe', '#377f7a', '#d9a021', '#658941'][i],
    p = a.map((n, j) => j * 25 + ',' + (33 - 28 * (n - m) / (Math.max(...a) - m))).join(' ');
  return '<svg viewBox="0 0 150 40" preserveAspectRatio="none"><polygon points="0,40 ' + p + ' 150,40" fill="' + c + '" opacity=".1"/><polyline points="' + p + '" fill="none" stroke="' + c + '" stroke-linejoin="round" stroke-width="2"/></svg>';
}
function openMetric(i) {
  $('title').textContent = names[i];
  $('detail').innerHTML = '<strong>' + data[s][i] + ' ' + units[i] + '</strong>' + graph(i) + '<section><small>06:00</small><small>12:00</small></section><p>' + answer(['suv', 'nam', 'temp', 'ph', 'ec', 'nur', 'ildiz'][i], s) + '</p>' + series(i).map((x, j) => '<section><small>' + (6 + j) + ':00</small>' + x + ' ' + units[i] + '</section>').join('');
  $('pop').showModal();
}
function say(t, me = false) {
  let p = document.createElement('p');
  p.textContent = t;
  if (me) p.className = 'me';
  $('log').append(p);
  p.scrollIntoView({
    block: 'nearest'
  });
}
function ask(t) {
  if (!t.trim()) return;
  say(t, true);
  say(answer(t, s));
  $('q').value = '';
}
function show(k) {
  page = k;
  document.querySelectorAll('nav button').forEach((b, i) => b.className = i === k ? 'on' : '');
  let v = $('view');
  window.scrollTo(0, 0);
  if (k === 1) {
    v.innerHTML = '<h1>Ko‘chat bilan suhbat</h1><small>Demo • Qoidalar asosidagi javoblar</small><div id="log"></div><div id="chips"></div><form><input id="q" placeholder="Menga savol bering…" maxlength="250"><button>Yuborish</button></form>';
    say(answer('', s));
    for (let t of ['Suv kerakmi?', 'Oziqa yetarlimi?', 'Ildiz signali', 'Harorat', 'Yorug‘lik', 'pH']) {
      let b = document.createElement('button');
      b.textContent = t;
      b.onclick = () => ask(t);
      $('chips').append(b);
    }
    document.querySelector('form').onsubmit = e => {
      e.preventDefault();
      ask($('q').value);
    };
    return;
  }
  if (k === 2) {
    v.innerHTML = '<h1>O‘lchovlar tarixi</h1><small>06:00 – 12:00 • Namunaviy ma’lumot</small>' + Array.from({
      length: 7
    }, (_, j) => '<aside><details ' + (!j ? 'open' : '') + '><summary><b>' + (12 - j) + ':00</b>　·　' + series(0)[6 - j] + '% tuproq namligi</summary>' + names.map((n, i) => '<section>' + n + '<b>' + series(i)[6 - j] + ' ' + units[i] + '</b></section>').join('') + '</details></aside>').join('');
    return;
  }
  v.innerHTML = `<article><b>Salom, fermer!</b><p>${answer('', s)}</p><img src="plant.svg" alt=""><button onclick="show(1)">Suhbatlashish　↗</button></article><section><h2>Datchiklar</h2><small>Bugun · 12:00</small></section><main>` + names.map((n, i) => '<button ' + (i === 6 ? 'style="grid-column:span 2"' : '') + ' onclick="openMetric(' + i + ')"><small>' + n + '</small><strong>' + data[s][i] + ' <small>' + units[i] + '</small></strong>' + graph(i) + '</button>').join('') + '</main><aside><small>ESP32 • Simulyatsiya<br>EC birligi taxminiy. Kumush elektrod signali va tarix sun’iy. Demo chegaralari ekinga moslab tekshirilishi kerak.</small></aside>';
}
$('mode').onchange = e => {
  s = e.target.selectedIndex;
  show(page);
};
show(0);
