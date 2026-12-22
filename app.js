/* AI 낭독 동화책 메이커 — Google AI Studio(Gemini API) 그림책 + 오디오북
 * 글·장면 구성: Gemini 구조화 출력 / 삽화: Gemini 이미지 모델(선택) 또는 장면 SVG / 낭독: 브라우저 TTS 또는 Gemini TTS */
const $ = (s) => document.querySelector(s);
const API = "https://generativelanguage.googleapis.com/v1beta/models/";
const LS = "nsm.";
const params = new URLSearchParams(location.search);
const state = {
  lang: params.get("lang") || localStorage.getItem(LS + "lang") || "ko",
  key: localStorage.getItem(LS + "key") || "",
  model: localStorage.getItem(LS + "model") || "gemini-2.5-flash",
  imgModel: localStorage.getItem(LS + "imgModel") || "gemini-2.5-flash-image",
  ttsModel: localStorage.getItem(LS + "ttsModel") || "gemini-2.5-flash-preview-tts",
  ttsVoice: localStorage.getItem(LS + "ttsVoice") || "Kore",
  engine: localStorage.getItem(LS + "engine") || "browser",
  books: JSON.parse(localStorage.getItem(LS + "books") || "[]"),
  bookId: localStorage.getItem(LS + "bookId") || "",
  page: 0, reading: false, busy: false,
};
const audioCache = new Map(); // `${bookId}:${page}` -> { url, pcm }
const t = (k, v) => { let s = I18N[state.lang][k] ?? I18N.ko[k] ?? k; if (v && typeof s === "string") for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, b); return s; };
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("on"), 3000); }
function saveBooks() {
  const own = state.books.filter((b) => !b.demo);
  try { localStorage.setItem(LS + "books", JSON.stringify(own)); }
  catch { localStorage.setItem(LS + "books", JSON.stringify(own.map((b) => ({ ...b, pages: b.pages.map(({ img, ...p }) => p) })))); toast(t("storageFull")); }
}
const allBooks = () => [...state.books, ...STORIES.demo[state.lang]];
const book = () => allBooks().find((b) => b.id === state.bookId) || allBooks()[0];
const last = () => book().pages.length + 1; // 0 = 표지, 1..n = 본문, n+1 = 끝

/* ---------- Gemini 호출 ---------- */
async function call(model, body) {
  if (!state.key) throw new Error(t("needKey"));
  const r = await fetch(API + encodeURIComponent(model) + ":generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": state.key }, body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || r.statusText);
  return j.candidates?.[0]?.content?.parts || [];
}
const SCENE = {
  type: "OBJECT",
  properties: {
    time: { type: "STRING", enum: ART.TIMES },
    place: { type: "STRING", enum: ART.PLACES },
    hero: { type: "STRING", enum: ART.HEROES },
    friend: { type: "STRING", enum: [...ART.HEROES, "none"] },
    props: { type: "ARRAY", items: { type: "STRING", enum: ART.PROPS } },
  },
  required: ["time", "place", "hero", "props"],
};
const BOOK_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    moral: { type: "STRING", description: "아이에게 남길 한 문장 교훈" },
    characterSheet: { type: "STRING", description: "English. Consistent visual description of the hero for an illustrator (colors, clothes, size)" },
    cover: SCENE,
    pages: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          text: { type: "STRING", description: "소리 내어 읽기 좋은 본문" },
          scene: SCENE,
          imagePrompt: { type: "STRING", description: "English. What the illustration of this page shows" },
        },
        required: ["text", "scene", "imagePrompt"],
      },
    },
  },
  required: ["title", "moral", "characterSheet", "cover", "pages"],
};

async function writeStory(f) {
  const A = I18N[state.lang].animals;
  const prompt = `당신은 수상 경력이 있는 그림책 작가입니다. 아래 조건으로 ${t("lang")} 그림 동화책을 쓰세요.
- 주인공: ${f.name} (${A[f.hero]}, hero="${f.hero}")
- 주제: ${I18N.ko.themes[f.theme]} / 대상: ${f.age}세 / 본문 ${f.pages}쪽
- 아이디어: ${f.idea || "자유"}
- 각 쪽은 ${f.age === "3-5" ? "1~2" : "2~3"}문장. 소리 내어 읽을 때 리듬이 좋게, 의성어·의태어와 반복 구절을 살려 주세요. 무섭거나 슬픈 결말은 피하고 따뜻하게 끝내세요.
- scene은 그 쪽 내용을 그림으로 옮기기 위한 장면 구성입니다. hero는 항상 "${f.hero}". 등장하는 친구가 있으면 friend에, 없으면 "none". props는 2~4개.
- imagePrompt와 characterSheet는 영어로, 글자가 들어간 그림은 피하세요.`;
  const parts = await call(state.model, { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.9, responseMimeType: "application/json", responseSchema: BOOK_SCHEMA } });
  const b = JSON.parse(parts.map((p) => p.text || "").join(""));
  const fix = (s) => ({ ...s, hero: f.hero, friend: s.friend === "none" ? undefined : s.friend });
  return { id: "b" + Date.now(), lang: state.lang, hero: f.hero, title: b.title, moral: b.moral, characterSheet: b.characterSheet, style: f.style, cover: fix(b.cover), pages: b.pages.map((p) => ({ ...p, scene: fix(p.scene) })) };
}
async function paint(b, setStatus) {
  const style = { watercolor: "soft watercolor and colored pencil", crayon: "bold crayon and pastel, childlike strokes", papercut: "layered paper-cut collage" }[b.style] || "soft watercolor";
  const jobs = [{ ref: b, prompt: `Book cover. ${b.title}.` }, ...b.pages.map((p) => ({ ref: p, prompt: p.imagePrompt }))];
  for (const [i, j] of jobs.entries()) {
    setStatus(t("drawing", { i: i + 1, n: jobs.length }));
    try {
      const parts = await call(state.imgModel, {
        contents: [{ role: "user", parts: [{ text: `Children's picture book illustration, ${style}, warm and gentle, 4:3 landscape, no text or letters. Main character: ${b.characterSheet}. Scene: ${j.prompt}` }] }],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
      });
      const img = parts.find((p) => p.inlineData || p.inline_data); const d = img?.inlineData || img?.inline_data;
      if (!d) throw new Error("no image");
      j.ref.img = `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`;
    } catch (e) { toast(t("imgFail") + e.message); break; }
  }
}
async function make(e) {
  e.preventDefault(); if (state.busy) return;
  const f = { name: $("#fName").value.trim() || (state.lang === "ko" ? "루미" : "Lumi"), hero: $("#fHero").value, theme: $("#fTheme").value, age: $("#fAge").value, pages: +$("#fPages").value, idea: $("#fIdea").value.trim(), img: $("#fImg").checked, style: $("#fStyle").value };
  const status = (s) => { $("#makeStatus").textContent = s; };
  let b;
  if (!state.key) {
    b = STORIES.template({ lang: state.lang, name: f.name, hero: f.hero, theme: f.theme, animals: I18N[state.lang].animals });
    toast(t("templMade"));
  } else {
    state.busy = true; $("#makeBtn").disabled = true; status(t("making"));
    try { b = await writeStory(f); if (f.img) await paint(b, status); toast(t("made")); }
    catch (err) { status(`${t("fail")}: ${err.message}`); return; }
    finally { state.busy = false; $("#makeBtn").disabled = false; }
  }
  status(""); state.books.unshift(b); saveBooks(); open(b.id);
}

/* ---------- 낭독: 브라우저 TTS ---------- */
let voices = [];
function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const want = book().lang === "ko" ? "ko" : "en";
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(want));
  const saved = localStorage.getItem(LS + "voice." + want);
  $("#voiceSel").innerHTML = voices.length ? voices.map((v, i) => `<option value="${i}" ${v.name === saved ? "selected" : ""}>${esc(v.name.replace(/Microsoft |Google /, ""))}</option>`).join("") : `<option>${t("noVoice")}</option>`;
}
function pageText(i = state.page) { const b = book(); return i === 0 ? b.title : i === last() ? b.moral : b.pages[i - 1].text; }
function speakBrowser(text, onend) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = book().lang === "ko" ? "ko-KR" : "en-US"; u.rate = +$("#rateSel").value; u.pitch = 1.05;
  const v = voices[+$("#voiceSel").value]; if (v) u.voice = v;
  u.onboundary = (ev) => { if (ev.name === "word" || ev.charIndex != null) mark(ev.charIndex); };
  u.onend = onend; u.onerror = () => stopReading();
  speechSynthesis.speak(u);
}
/* ---------- 낭독: Gemini TTS (PCM 24kHz → WAV) ---------- */
function wav(pcm, rate = 24000) {
  const h = new DataView(new ArrayBuffer(44)); const w = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  return new Blob([h.buffer, pcm], { type: "audio/wav" });
}
async function ttsPage(i) {
  const k = `${book().id}:${i}`; if (audioCache.has(k)) return audioCache.get(k);
  const lead = book().lang === "ko" ? "잠자리에서 아이에게 읽어 주듯 다정하고 천천히 읽어 주세요: " : "Read this gently and slowly, like a bedtime story: ";
  const parts = await call(state.ttsModel, { contents: [{ parts: [{ text: lead + pageText(i) }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: state.ttsVoice } } } } });
  const d = parts.find((p) => p.inlineData || p.inline_data); const data = (d?.inlineData || d?.inline_data)?.data;
  if (!data) throw new Error("no audio");
  const pcm = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const v = { url: URL.createObjectURL(wav(pcm)), pcm }; audioCache.set(k, v); return v;
}
const player = new Audio();
async function speakGemini(onend) {
  try {
    $("#readBtn").textContent = "…"; const a = await ttsPage(state.page); if (!state.reading) return;
    $("#readBtn").textContent = t("stop");
    player.src = a.url; player.playbackRate = +$("#rateSel").value / 0.9; player.onended = onend;
    player.ontimeupdate = () => { if (player.duration) mark(Math.floor((player.currentTime / player.duration) * pageText().length)); };
    await player.play();
  } catch (e) { toast(`${t("fail")}: ${e.message}`); stopReading(); }
}
function readPage() {
  if (!state.reading) return;
  const after = () => { mark(-1); if (state.reading && $("#autoChk").checked && state.page < last()) setTimeout(() => { if (state.reading) { go(state.page + 1, true); readPage(); } }, 700); else stopReading(); };
  if (state.engine === "gemini") speakGemini(after); else speakBrowser(pageText(), after);
}
function startReading() {
  if (state.engine === "gemini" && !state.key) { toast(t("needKey")); return; }
  if (state.engine === "browser" && !("speechSynthesis" in window)) return;
  state.reading = true; $("#readBtn").textContent = t("stop"); $("#readBtn").classList.add("on"); readPage();
}
function stopReading() {
  state.reading = false; if ("speechSynthesis" in window) speechSynthesis.cancel(); player.pause();
  $("#readBtn").textContent = t("read"); $("#readBtn").classList.remove("on"); mark(-1);
}
function mark(ci) {
  document.querySelectorAll("#txt .w").forEach((w) => w.classList.toggle("hi", ci >= 0 && ci >= +w.dataset.s && ci < +w.dataset.e));
}
async function exportWav() {
  if (!state.key) return toast(t("needKey"));
  const n = last() + 1, chunks = []; const gap = new Uint8Array(24000 * 2 * 0.8);
  try {
    for (let i = 0; i < n; i++) { $("#makeStatus").textContent = t("ttsLoading", { i: i + 1, n }); const a = await ttsPage(i); chunks.push(a.pcm, gap); }
    const all = new Uint8Array(chunks.reduce((s, c) => s + c.length, 0)); let o = 0; chunks.forEach((c) => { all.set(c, o); o += c.length; });
    download(`${book().title}.wav`, wav(all)); toast(t("wavDone"));
  } catch (e) { toast(`${t("fail")}: ${e.message}`); }
  $("#makeStatus").textContent = "";
}

/* ---------- 책 화면 ---------- */
function words(text) {
  let pos = 0;
  return text.split(/(\s+)/).map((w) => { const s = pos; pos += w.length; return /^\s+$/.test(w) ? w : `<span class="w" data-s="${s}" data-e="${pos}">${esc(w)}</span>`; }).join("");
}
const artOf = (b, i) => { const p = i === 0 || i === last() ? b : b.pages[i - 1]; const sc = i === 0 || i === last() ? b.cover : p.scene; return p.img ? `<img src="${p.img}" alt="">` : ART.draw(sc, i + 7 * b.title.length); };
function renderBook(flip) {
  const b = book(), i = state.page, n = last();
  $("#pic").innerHTML = artOf(b, i) + (i === n ? `<div class="endmark">${t("theEnd")}</div>` : "");
  $("#txt").className = "txt " + (i === 0 ? "isCover" : i === n ? "isEnd" : "");
  $("#txt").innerHTML = i === 0
    ? `<div class="kick">${b.demo ? t("demoTag") + " · " : ""}${esc(I18N[state.lang].heroes[b.hero] || "")}</div><h2 class="title">${words(b.title)}</h2><p class="by">${t("byline")}</p><button class="primary" id="startBtn">${t("start")}</button>`
    : i === n ? `<div class="kick">${t("moral")}</div><p class="moral">${words(b.moral)}</p><button class="ghost" id="againBtn">${t("again")}</button>`
    : `<p class="story">${words(b.pages[i - 1].text)}</p><span class="folio">${i} / ${n - 1}</span>`;
  $("#pageNo").textContent = i === 0 ? t("cover") : i === n ? t("end") : `${i} / ${n - 1} ${t("page")}`;
  $("#prevBtn").disabled = i === 0; $("#nextBtn").disabled = i === n;
  $("#thumbs").innerHTML = Array.from({ length: n + 1 }, (_, k) => `<button class="th ${k === i ? "on" : ""}" data-p="${k}" title="${k}">${k === 0 ? "★" : k === n ? "✿" : k}</button>`).join("");
  if (flip) { const el = $("#book"); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }
}
function go(p, keepReading) {
  p = Math.max(0, Math.min(last(), p)); if (p === state.page) return;
  if (!keepReading) stopReading();
  state.page = p; renderBook(true);
}
function open(id) { stopReading(); state.bookId = id; state.page = 0; localStorage.setItem(LS + "bookId", id); loadVoices(); render(); }
function renderShelf() {
  $("#shelf").innerHTML = allBooks().map((b) => `<div class="bk ${b.id === book().id ? "on" : ""}" data-id="${b.id}">
    <div class="cv">${b.img ? `<img src="${b.img}" alt="">` : ART.draw(b.cover, 3 + b.title.length)}</div>
    <div class="meta"><b>${esc(b.title)}</b><small>${b.demo ? t("demoTag") + " · " : ""}${b.pages.length}${t("page")} · ${esc(I18N[state.lang].heroes[b.hero] || "")}</small></div>
    ${b.demo ? "" : `<button class="x" data-del="${b.id}" title="${t("del")}">✕</button>`}</div>`).join("");
}
function render() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll("[data-ph]").forEach((el) => { el.placeholder = t(el.dataset.ph); });
  $("#langBtn").textContent = state.lang === "ko" ? "EN" : "한국어";
  const opt = (id, obj, cur) => { const v = cur ?? $(id).value; $(id).innerHTML = Object.entries(obj).map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join(""); };
  opt("#fHero", I18N[state.lang].heroes); opt("#fTheme", I18N[state.lang].themes); opt("#fAge", I18N[state.lang].ages); opt("#fStyle", I18N[state.lang].styles);
  opt("#engineSel", { browser: t("engBrowser"), gemini: t("engGemini") }, state.engine);
  $("#voiceWrap").hidden = state.engine !== "browser"; $("#styleWrap").hidden = !$("#fImg").checked;
  if (!$("#fName").value || $("#fName").dataset.auto) { $("#fName").value = state.lang === "ko" ? "루미" : "Lumi"; $("#fName").dataset.auto = "1"; }
  $("#readBtn").textContent = state.reading ? t("stop") : t("read");
  renderBook(false); renderShelf();
}

/* ---------- 내보내기 ---------- */
function download(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]/g, "_"); a.click(); }
function exportHtml() {
  const b = book(), n = last();
  const pages = Array.from({ length: n + 1 }, (_, i) => `<section><div class="p">${artOf(b, i)}</div><div class="t">${i === 0 ? `<h1>${esc(b.title)}</h1><p><i>${t("byline")}</i></p>` : i === n ? `<h2>${t("theEnd")}</h2><p>${esc(b.moral)}</p>` : `<p>${esc(b.pages[i - 1].text)}</p><small>${i}</small>`}</div></section>`).join("");
  const html = `<!DOCTYPE html><html lang="${b.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(b.title)}</title><style>body{margin:0;background:#f3ede4;font:20px/1.8 "Gowun Batang","Noto Serif KR",Georgia,serif;color:#3a2e25}section{max-width:980px;margin:30px auto;display:grid;grid-template-columns:1.2fr 1fr;background:#fffaf2;border-radius:18px;overflow:hidden;box-shadow:0 18px 40px -20px #6b4a33;page-break-after:always}.p svg,.p img{width:100%;height:100%;display:block;object-fit:cover;aspect-ratio:4/3}.t{padding:40px;display:flex;flex-direction:column;justify-content:center}h1{font-size:40px;line-height:1.3}small{color:#a08872}@media(max-width:700px){section{grid-template-columns:1fr}}</style></head><body>${pages}</body></html>`;
  download(`${b.title}.html`, new Blob([html], { type: "text/html" }));
}

/* ---------- 이벤트 ---------- */
function openKey() { $("#keyIn").value = state.key; $("#modelIn").value = state.model; $("#imgModelIn").value = state.imgModel; $("#ttsModelIn").value = state.ttsModel; $("#ttsVoiceIn").value = state.ttsVoice; $("#keyDlg").showModal(); }
$("#keyBtn").onclick = openKey;
$("#keySave").onclick = () => {
  state.key = $("#keyIn").value.trim(); state.model = $("#modelIn").value.trim() || "gemini-2.5-flash"; state.imgModel = $("#imgModelIn").value.trim() || "gemini-2.5-flash-image";
  state.ttsModel = $("#ttsModelIn").value.trim() || "gemini-2.5-flash-preview-tts"; state.ttsVoice = $("#ttsVoiceIn").value.trim() || "Kore";
  for (const k of ["key", "model", "imgModel", "ttsModel", "ttsVoice"]) localStorage.setItem(LS + k, state[k]);
  audioCache.clear(); toast(t("saved"));
};
$("#langBtn").onclick = () => {
  stopReading(); state.lang = state.lang === "ko" ? "en" : "ko"; localStorage.setItem(LS + "lang", state.lang);
  if (book().demo || !allBooks().some((b) => b.id === state.bookId)) { state.bookId = book().id; }
  state.page = Math.min(state.page, last()); loadVoices(); render();
};
$("#prevBtn").onclick = () => go(state.page - 1);
$("#nextBtn").onclick = () => go(state.page + 1);
$("#readBtn").onclick = () => (state.reading ? stopReading() : startReading());
$("#txt").addEventListener("click", (e) => { if (e.target.id === "startBtn") go(1); if (e.target.id === "againBtn") go(0); });
$("#thumbs").addEventListener("click", (e) => { const p = e.target.dataset.p; if (p != null) go(+p); });
$("#pic").addEventListener("click", (e) => { const r = $("#pic").getBoundingClientRect(); go(state.page + (e.clientX - r.left > r.width / 2 ? 1 : -1)); });
document.addEventListener("keydown", (e) => { if (e.target.closest("input,textarea,select")) return; if (e.key === "ArrowRight") go(state.page + 1); if (e.key === "ArrowLeft") go(state.page - 1); if (e.key === " ") { e.preventDefault(); state.reading ? stopReading() : startReading(); } });
$("#engineSel").onchange = (e) => { stopReading(); state.engine = e.target.value; localStorage.setItem(LS + "engine", state.engine); $("#voiceWrap").hidden = state.engine !== "browser"; if (state.engine === "gemini" && !state.key) toast(t("needKey")); };
$("#voiceSel").onchange = () => { const v = voices[+$("#voiceSel").value]; if (v) localStorage.setItem(LS + "voice." + (book().lang === "ko" ? "ko" : "en"), v.name); };
$("#fImg").onchange = () => { $("#styleWrap").hidden = !$("#fImg").checked; if ($("#fImg").checked && !state.key) toast(t("needKey")); };
$("#fName").oninput = () => { delete $("#fName").dataset.auto; };
$("#makeForm").onsubmit = make;
$("#shelf").addEventListener("click", (e) => {
  const del = e.target.dataset.del;
  if (del) { e.stopPropagation(); if (confirm(t("confirmDel"))) { state.books = state.books.filter((b) => b.id !== del); saveBooks(); if (state.bookId === del) open(allBooks()[0].id); else renderShelf(); } return; }
  const el = e.target.closest(".bk"); if (el) open(el.dataset.id);
});
$("#htmlBtn").onclick = exportHtml;
$("#printBtn").onclick = () => window.print();
$("#wavBtn").onclick = exportWav;
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = loadVoices;

if (params.has("demo")) state.bookId = "demo-lumi";
if (params.get("book")) state.bookId = params.get("book");
if (!allBooks().some((b) => b.id === state.bookId)) state.bookId = allBooks()[0].id;
if (params.get("page")) state.page = Math.min(+params.get("page") || 0, last());
loadVoices(); render();
