const $ = (selector) => document.querySelector(selector);
const paths = {
  home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  chat: "M21 11a9 9 0 0 1-12 9L3 21l1-6A9 9 0 1 1 21 11M8 11h.1M12 11h.1M16 11h.1",
  graph: "M4 3V20H22M7 14L11 9L15 12L21 5",
  list: "M4 6l2 2 4-5M13 6h8M4 15l2 2 4-5M13 15h8",
  drop: "M12 2Q5 11 5 14a7 7 0 0 0 14 0Q19 11 12 2M9 14q0 3 3 3",
  temp: "M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0M12 9v8",
  flask: "M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14h8",
  bolt: "M14 2L4 14H11L10 22L20 10H13Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1",
  wind: "M3 8H13a3 3 0 1 0-3-3M3 12H19a2 2 0 1 0-2-2M4 16H14a3 3 0 1 1-3 3",
  arrow: "M6 12H19M13 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  up: "M12 19V5M5 12l7-7 7 7",
};
const icon = (id) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[id] +
  '"/></svg>';
const safe = (value) => {
  const el = document.createElement("span");
  el.textContent = value;
  return el.innerHTML;
};
const pages = ["Issiqxona", "Suhbat", "Tahlil", "Kundalik"];
const modal = $("dialog"),
  view = $("#view");
let active = 0,
  record = scenarios[0],
  metric = 0,
  thread = [],
  tg,
  timer;
function connect() {
  tg = window.Telegram?.WebApp;
  if (!tg?.initData) return;
  tg.ready();

  tg.expand();
  tg.BackButton?.onClick(() => (modal.open ? modal.close() : go(0)));
  back();
}
function back() {
  if (!tg?.initData || !tg.BackButton) return;
  if (active || modal.open) tg.BackButton.show();
  else tg.BackButton.hide();
}
function notify(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function panel(title, html) {
  $("#heading").textContent = title;
  $("#detail").innerHTML = html;
  if (!modal.open) modal.showModal();
  back();
}
modal.onclose = back;
$("#close").onclick = () => modal.close();
$("#source").onclick = () => {
  panel(
    "Ma’lumot manbasi",
    scenarios
      .map(
        (r, i) =>
          `<button class="option ${r === record ? "chosen" : ""}" data-sample="${i}"><b>${i ? "Demo · " : ""}${r.label}</b><small>${r.note}</small></button>`,
      )
      .join("") +
      '<label class="upload">Model hisobotini yuklash<input type="file" accept=".json,application/json"></label><small>JSON fayl shu qurilmada o‘qiladi. Telegram orqali savol bersangiz, savol, oldingi savol va tanlangan o‘lchovlar Google’ga yuboriladi. <a href="example.json" download>Namuna olish</a></small><p role="alert" id="error"></p>',
  );
  $("input[type=file]").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 20000) throw Error();
      const report = readReport(await f.text());
      if (modal.open && e.target.isConnected) select(report);
    } catch {
      $("#error").textContent =
        "JSON mos kelmadi. Namuna faylidagi tartibni tekshiring.";
      e.target.value = "";
    }
  };
};
function select(r) {
  record = r;
  thread = [];

  metric = summary(r)[2] ?? 0;
  modal.close();
  go(0);
}
function home() {
  const [title, msg] = summary(record);
  return `<section class="hero"><div class="eyebrow"><i></i> O‘SIMLIKNING OVOZI</div><h1>${title}</h1><p>${safe(msg)}</p><div class="actions"><button class="primary" data-page="1">${icon("chat")} Suhbatlashish</button><button id="speakHome" aria-label="O‘simlikni tinglash"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg></button></div></section>
 <div class="row"><h2>O‘lchovlar</h2><button class="link" data-page="2">Tahlil ${icon("arrow")}</button></div>
 <div class="grid">${metrics.map(([name, unit, id], i) => `<button data-metric="${i}" class="tile t${i} ${!record.message && (i === summary(record)[2] || (i === 5 && record.values[5] < 45)) ? "attention" : ""}"><span class="symbol">${icon(id)}</span><span class="arrow">${icon("arrow")}</span><span class="name">${name}</span><strong>${String(record.values[i]).replace(".", ",")} <em>${unit}</em></strong></button>`).join("")}</div>
 <button id="rootSignal" class="tile"><span class="symbol">${icon("bolt")}</span><span>Kumush elektrod · ${record.message ? "Hisobot" : "Demo"}<b>${signal(record)}</b></span>${icon("arrow")}</button>
 <small>${record.note} ${record.message ? "" : "Tavsiyalar namunaviy."}</small>`;
}
function chart() {
  const a = series(record, metric);
  if (!a.length)
    return "<p>Bu hisobotda bitta o‘lchov bor. Soatlik grafikni ko‘rish uchun yuqoridan demo tanlang.</p>";
  const low = Math.min(...a),
    high = Math.max(...a);
  const pts = a.map((n, j) => [
    20 + j * 43,
    92 - (65 * (n - low)) / (high - low),
  ]);
  const line = pts.map((p) => p.join(",")).join(" ");
  return `<h3>06:00 – 12:00 · Demo</h3><svg class="chart" viewBox="0 0 300 124" role="img" aria-label="Namunaviy soatlik grafik"><polygon points="20,103 ${line} 278,103" fill="#e3f5de"/><polyline points="${line}" stroke="#1b795e" stroke-width="2.4" fill="none"/>${pts.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="3" fill="#17644f"/><text x="${x}" y="${y - 10}">${a[j]}</text><text x="${x}" y="119">${String(j + 6).padStart(2, "0")}:00</text>`).join("")}</svg>`;
}
function analysis() {
  return `<h1>Tahlil</h1><select aria-label="Ko‘rsatkich">${metrics.map(([name], i) => `<option ${metric === i ? "selected" : ""}>${name}</option>`).join("")}</select><section class="box"><h2>${display(record, metric)}</h2>${chart()}<hr><h3>Tekshirish uchun</h3><p>${metrics[metric][3]}</p></section><small>${record.note}</small><button class="dark" id="export">O‘lchovlarni CSV qilib olish</button>`;
}
function chat() {
  return `<h1>Ko‘chat bilan suhbat</h1><div id="log" aria-live="polite"></div><div class="chips">${["Nima qilay?", "Ildizim qanday?", "Suv kerakmi?", "Harorat", "O‘g‘it kerakmi?", "Havo namligi", "Yorug‘lik", "pH", "Hisobot"].map((q) => "<button data-ask>" + q + "</button>").join("")}</div><form><input required maxlength="240" placeholder="Savol yozing…" aria-label="Savol"><button aria-label="Yuborish">${icon("up")}</button></form>`;
}

async function requestAI(data) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, initData: tg.initData }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw Error("unavailable");
  return res.json();
}
function messages() {
  const log = $("#log");
  log.innerHTML =
    "<p>" +
    safe(greeting(record)) +
    "</p>" +
    thread
      .map(
        ([q, a, label]) =>
          '<p class="mine">' +
          safe(q) +
          "</p><p><b>" +
          label +
          "</b>" +
          safe(a) +
          "</p>",
      )
      .join("");
  log.scrollTop = log.scrollHeight;
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    let listen = $("#listen");
    if (!listen) {
      listen = document.createElement("button");
      listen.id = "listen";
      listen.className = "link";
      listen.textContent = "▷ Javobni tinglash";
      log.after(listen);
    }
    listen.disabled = thread.at(-1)?.[2] === "Kutilmoqda";
    setupSpeech(listen, thread.at(-1)?.[1] || greeting(record));
  }
}
function setupSpeech(listen, text) {
  const original = listen.dataset.original || listen.innerHTML;
  listen.dataset.original = original;
  listen.onclick = () => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
      return notify("Ovozli o‘qish bu qurilmada mavjud emas.");
    const synth = window.speechSynthesis;
    if (synth.speaking) {
      synth.cancel();
      listen.innerHTML = original;
      return;
    }
    const voice = synth.getVoices().find((v) => /^uz(-|$)/i.test(v.lang));
    if (!voice) return notify("Qurilmada o‘zbekcha ovoz topilmadi.");
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onend = speech.onerror = () => (listen.innerHTML = original);
    listen.textContent = listen.id === "speakHome" ? "■" : "■ To‘xtatish";
    synth.speak(speech);
  };
}

async function ask(q) {
  if (!q.trim() || thread.at(-1)?.[2] === "Kutilmoqda") return;
  const ai = Boolean(tg?.initData);
  const last = thread.at(-1);
  const row = [
    q,
    ai ? "Javob tayyorlanmoqda…" : reply(q, record, last?.[0]),
    ai ? "Kutilmoqda" : "Tayyor javob",
  ];
  thread.push(row);
  thread = thread.slice(-30);
  messages();
  $("form input").value = "";
  if (!ai) return;
  const r = record,
    scenario = scenarios.indexOf(r);
  try {
    const { answer } = await requestAI({
      question: q,
      previous: followUp(q) && last?.[2] === "AgroSalt" ? last[0] : "",
      scenario,
      values: scenario === -1 ? r.values : undefined,
      silverMv: r.silverMv,
      referenceMv: r.referenceMv,
    });
    if (!answer) throw Error();
    if (
      last &&
      last[0] !== q &&
      last[1] === answer &&
      topics(q).length &&
      topics(q).join() !== topics(last[0]).join()
    ) {
      row[1] = reply(q, r);
      row[2] = "Tayyor javob";
    } else {
      row[1] = answer;
      row[2] = "AgroSalt";
    }
  } catch {
    row[1] = reply(q, r, last?.[0]);
    row[2] = "AI javobi olinmadi · Tayyor javob";
  }
  if (active === 1 && thread.includes(row)) messages();
}
let entries = [];
try {
  entries = JSON.parse(localStorage.getItem("agrosalt.notes.v1") || "[]");
} catch {}
function journal() {
  return (
    `<h1>Kundalik</h1><p>O‘lchovlarni izoh bilan shu qurilmada saqlang.</p><form><input aria-label="Izoh" placeholder="Masalan, qayta o‘lchadim" maxlength="120"><button>Saqlash</button></form>` +
    entries
      .map(
        (entry, i) =>
          `<section class="box"><small>${safe(entry.date)} · ${safe(entry.label)}</small><h3>${safe(entry.note)}</h3>${entry.lines.map((x) => '<div class="entry">' + safe(x) + "</div>").join("")}<button data-remove="${i}" class="link">Yozuvni o‘chirish</button></section>`,
      )
      .join("")
  );
}
function save(next) {
  entries = next;
  try {
    localStorage.setItem("agrosalt.notes.v1", JSON.stringify(entries));
  } catch {
    notify("Xotira yopiq. O‘zgarish shu seansda saqlanadi.");
  }
  go(3);
}
function download() {
  const rows = metrics.map(([name, u], i) =>
    [name, record.values[i], u, record.label].join(";"),
  );
  if (record.silverMv !== undefined)
    rows.push(
      [
        record.message ? "Kumush elektrod" : "Kumush elektrod (demo)",
        record.silverMv,
        "mV",
        record.label,
      ].join(";"),
    );
  if (record.referenceMv !== undefined)
    rows.push(
      [
        record.message ? "Tayanch" : "Tayanch (demo)",
        record.referenceMv,
        "mV",
        record.label,
      ].join(";"),
    );
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFFKo‘rsatkich;Qiymat;Birlik;Manba\r\n" + rows.join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "AgroSalt.csv";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function go(i) {
  window.speechSynthesis?.cancel();
  active = i;
  $("nav").innerHTML = pages
    .map(
      (name, j) =>
        `<button data-page="${j}" ${i === j ? 'aria-current="page"' : ""}>${icon(["home", "chat", "graph", "list"][j])}${name}</button>`,
    )
    .join("");
  $("#source").innerHTML =
    (scenarios.indexOf(record) > 0 ? "Demo · " : "") +
    record.label +
    icon("down");
  view.innerHTML = [home, chat, analysis, journal][i]();
  if (i === 0) setupSpeech($("#speakHome"), greeting(record));
  if (i === 0)
    $("#rootSignal").onclick = () =>
      panel(
        "Ildiz signali",
        "<p>" +
          safe(rootAdvice(record)) +
          '</p><button class="dark" id="askRoot">Ko‘chatdan so‘rash</button>',
      );
  if (i === 1) {
    messages();
    $("form").onsubmit = (e) => {
      e.preventDefault();
      ask($("form input").value);
    };
  }
  if (i === 2) {
    $("select").onchange = (e) => {
      metric = e.target.selectedIndex;
      go(2);
    };
    $("#export").onclick = download;
  }
  if (i === 3)
    $("form").onsubmit = (e) => {
      e.preventDefault();
      save([
        {
          date: new Date().toLocaleString("uz-UZ"),
          label: record.label,
          note: $("form input").value.trim() || "O‘lchovlar",
          lines: metrics
            .map((_, j) => display(record, j))
            .concat(
              "Kumush elektrod" +
                (record.message ? "" : " (demo)") +
                " — " +
                signal(record),
            ),
        },
        ...entries,
      ]);
    };
  back();
  view.scrollTop = 0;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "askRoot") {
    modal.close();
    go(1);
    ask(
      "Ildizingdagi kumush elektrod va boshqa o‘lchovlarga qarab hozir nima qilay?",
    );
    return;
  }
  const d = b.dataset;
  if ("sample" in d) select(scenarios[+d.sample]);
  if ("metric" in d) {
    metric = +d.metric;
    go(2);
  }
  if ("page" in d) go(+d.page);
  if ("ask" in d) ask(b.textContent);
  if ("remove" in d && confirm("Bu yozuv o‘chirilsinmi?"))
    save(entries.filter((_, i) => i !== +d.remove));
});
select(record);
if (location.protocol === "https:") {
  const sdk = document.createElement("script");
  sdk.src = "https://telegram.org/js/telegram-web-app.js";
  sdk.onload = connect;
  document.head.append(sdk);
}
