/* The puzzles friends send from Xezêne, played in the browser. No server: the puzzle is in the
   address after the #, which browsers do not send anywhere.
   Must stay in step with lib/features/friends/friend_link.dart in the app (tools/play/check.js). */
"use strict";

// ---------- the text of a link ----------
const KMR_LOW = "abcçdeêfghiîjklmnopqrsştuûvwxyz", KMR_UP = "ABCÇDEÊFGHIÎJKLMNOPQRSŞTUÛVWXYZ";
const CKB = new Set("ئابپتجچحخدرڕزژسشعغفڤقکگلڵمنھەوۆیێ");
const MAX_SECONDS = 3599, MAX_NAME = 18, MAX_MESSAGE = 120, GREETINGS = 9, PER_FILE = 50;

function textHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/** Tile form: uppercase Kurmanji, ھ for Sorani h. */
function normalize(text, d) {
  if (d === "k") {
    let out = "";
    for (const c of text.normalize("NFC")) {
      const i = KMR_LOW.indexOf(c);
      if (i >= 0) out += KMR_UP[i];
      else if (KMR_UP.includes(c)) out += c;
    }
    return out;
  }
  const t = text.replace(/[\u0640\u064b-\u065f\u0670\u200c-\u200f]/g, "").replace(/ك/g, "ک").replace(/[يى]/g, "ی").replace(/ة/g, "ە").replace(/ه/g, "ھ");
  return [...t].filter((c) => CKB.has(c)).join("");
}

function wordOk(word, d) {
  const g = [...word];
  return g.length >= 3 && g.length <= 10 && normalize(word, d) === word && new Set(g).size > 1 && !BLOCKED.has(textHash(word));
}

// eslint-disable-next-line no-control-regex
const UNSEEN = /[|<>\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
function clean(text, max) {
  const t = text.replace(UNSEEN, " ").replace(/\s+/g, " ").trim();
  for (const w of t.split(" ")) for (const d of "sk") {
    const n = normalize(w, d);
    if (n.length > 1 && BLOCKED.has(textHash(n))) return "";
  }
  return [...t].slice(0, max).join("").trim();
}
const cleanName = (name) => clean(name.replace(/[/:@\\]/g, " "), MAX_NAME);
/** A message in the sender's own words: one line, no web addresses. */
const cleanMessage = (text) => clean(text.replace(/\w*:\/\/|www\./gi, " "), MAX_MESSAGE);

function base64(text) {
  let bin = "";
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function encode(p) {
  const own = p.kind === "w" && p.text ? cleanMessage(p.text) : "";
  const f = p.kind === "w" ? [p.word, p.greeting, cleanName(p.from), ...(own ? [own] : [])] : p.kind === "t" || p.kind === "x" ? [p.level, p.seconds, cleanName(p.from)] : [p.id];
  const text = ["1", p.kind, p.d, ...f].join("|"), code = base64(text);
  return /[-_]$/.test(code) ? base64(text + " ") : code;
}

function decode(code) {
  if (!code || code.length > 900 || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const f = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))).split("|");
    const [version, kind, d] = f;
    if (version !== "1" || (d !== "s" && d !== "k")) return null;
    const int = (s, min, max) => (/^\d{1,6}$/.test(s) && +s >= min && +s <= max ? +s : null);
    if (kind === "w" && (f.length === 6 || f.length === 7)) {
      const greeting = int(f[4], 0, GREETINGS - 1);
      return greeting === null || !wordOk(f[3], d) ? null : { kind, d, word: f[3], greeting, from: cleanName(f[5]), text: f.length === 7 ? cleanMessage(f[6]) : "" };
    }
    if ((kind === "t" || kind === "x") && f.length === 6) {
      const level = int(f[3], 1, 99999), seconds = int(f[4], 1, MAX_SECONDS);
      return level === null || seconds === null ? null : { kind, d, level, seconds, from: cleanName(f[5]) };
    }
    if (kind === "p" && f.length === 4 && f[3].trim()) return { kind, d, id: f[3].trim() };
  } catch (_) { /* not one of ours */ }
  return null;
}

/** The letters in an order that does not spell the word; the same as in the app. */
function hiddenLetters(word) {
  const g = [...word];
  let h = textHash(word);
  for (let tries = 0; tries < 8; tries++) {
    for (let i = g.length - 1; i > 0; i--) {
      h = (h * 48271 + 11) % 0x7fffffff;
      const k = h % (i + 1);
      [g[i], g[k]] = [g[k], g[i]];
    }
    if (g.join("") !== word) return g;
  }
  return g.reverse();
}

if (typeof document !== "undefined") start();

function start() {
  // ---------- words of the page ----------
  const T = {
    s: {
      brand: "خەزێنە", friend: "هاوڕێیەکت", from: (n) => `${n} وشەیەکی بۆ تۆ شاردووەتەوە`, how: "پیتەکان ببەستەوە و وشەکە بدۆزەوە", no: "ئەمە نییە، دووبارە هەوڵ بدە",
      found: "دۆزیتەوە!", sender: (n) => `نێرەر: ${n}`, back: "تۆش یەکێک بنێرە", play: "خەزێنە دابەزێنە",
      greet: ["سڵاو و ڕێز!", "نەورۆزت پیرۆز بێت!", "ڕۆژی لەدایکبوونت پیرۆز بێت!", "جەژنت پیرۆز بێت!", "پیرۆزە!", "خۆشم دەوێیت!", "بیرت دەکەم!", "زۆر سوپاس!", "سەرکەوتوو بیت!"],
      beat: "لە من خێراترە؟", calls: (n) => `${n} تۆی بۆ پێشبڕکێ بانگ کردووە`, rule: (w, t) => `هەموو ${w} وشەکە لە کەمتر لە ${t} دا بدۆزەوە.`, go: "دەست پێ بکە", you: "تۆ",
      won: "بردتەوە!", tie: "یەکسانن!", lost: "هەموو وشەکانت دۆزییەوە!", mine: (t) => `کاتی تۆ: ${t}`, again: "دووبارە هەوڵ بدە", callFriend: "هاوڕێیەک بانگ بکە", name: "ناوی خۆت",
      timeMsg: (t, l) => `⏱ هەموو وشەکانم لە ${t} دا دۆزییەوە. دەتوانیت لە من خێراتر بیت؟\n${l}`,
      cross: "خاچەوشە", search: "وشە بدۆزەوە", level: (n) => `ئاستی ${n}`, proverb: "پەندی پێشینان", today: "پەندی ئەمڕۆ", clue: "ڕێنمایی", phow: "پیتەکان ببەستەوە و وشەکانی پەندەکە بدۆزەوە", solved: "ئافەرین! پەندەکەت دۆزییەوە", line: (a, b) => `${a} لە ${b} وشە بە یەکەم هەوڵ`,
      can: "تۆش دەتوانیت؟", share: "هاوبەشکردن", next: "پەندی دووەم", tomorrow: "بەیانی دوو پەندی نوێ دێن", copied: "کۆپی کرا", missing: "ئەم مەتەڵە نەدۆزرایەوە", net: "ئینتەرنێت نییە، دووبارە هەوڵ بدە", bad: "لینکەکە تەواو نییە. ئەمە پەندی ئەمڕۆیە:",
      open: "لە ئەپەکەدا بیکەرەوە", more: "هەزاران وشە و مەتەڵی کوردی، بەخۆڕایی", android: "خەزێنە ئێستا بۆ ئەندرۆیدە", hint: "یارمەتی", close: "داخستن", tag: "#پەندی_پێشینان #خەزێنە",
    },
    k: {
      brand: "Xezêne", friend: "Hevalekî te", from: (n) => `${n} ji te re peyvek veşartiye`, how: "Tîpan girêde û peyvê bibîne", no: "Ne ev e, dîsa biceribîne",
      found: "Te dît!", sender: (n) => `Ji ${n}`, back: "Tu jî yekê bişîne", play: "Xezêneyê daxe",
      greet: ["Silav û rêz!", "Newroza te pîroz be!", "Rojbûna te pîroz be!", "Cejna te pîroz be!", "Pîroz be!", "Ez ji te hez dikim!", "Min bêriya te kiriye!", "Gelek spas!", "Serkeftin!"],
      beat: "Ji min zûtir e?", calls: (n) => `${n} te vedixwîne pêşbaziyê`, rule: (w, t) => `Her ${w} peyvan di kêmtirî ${t} de bibîne.`, go: "Dest pê bike", you: "Tu",
      won: "Te qezenc kir!", tie: "Wekhev in!", lost: "Te hemû peyv dîtin!", mine: (t) => `Dema te: ${t}`, again: "Dîsa biceribîne", callFriend: "Hevalekî vexwîne", name: "Navê te",
      timeMsg: (t, l) => `⏱ Min hemû peyv di ${t} de dîtin. Tu dikarî ji min zûtir bî?\n${l}`,
      cross: "Xaçepirs", search: "Peyvan bibîne", level: (n) => `Asta ${n}`, proverb: "Gotinên pêşiyan", today: "Gotina îro", clue: "Nîşan", phow: "Tîpan girêde û peyvên gotinê bibîne", solved: "Aferîn! Te gotin dît", line: (a, b) => `${a} ji ${b} peyvan di hewldana yekem de`,
      can: "Tu jî dikarî?", share: "Parve bike", next: "Gotina duyem", tomorrow: "Sibê du gotinên nû tên", copied: "Hat kopîkirin", missing: "Ev mamik nehat dîtin", net: "Înternet tune, dîsa biceribîne", bad: "Lînk ne temam e. Ev gotina îro ye:",
      open: "Di sepanê de veke", more: "Bi hezaran peyv û mamikên kurdî, belaş", android: "Xezêne niha ji bo Androidê ye", hint: "Alîkarî", close: "Bigire", tag: "#GotinênPêşiyan #Xezêne",
    },
  };
  const COLORS = ["#F0605D", "#3BA8E0", "#22B573", "#8E5BE0", "#F29A2E", "#E35BB5", "#14B8A6", "#5468E8"];
  const ICON = {
    heart: "M12 21.3 10.5 20C5.4 15.4 2 12.3 2 8.500A5.500 5.500 0 0 1 12 5.100 5.500 5.500 0 0 1 22 8.500c0 3.800-3.400 6.900-8.500 11.500z",
    clock: "M9 1h6v2H9zm2 7h2v6h-2zM12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14z",
    cup: "M19 5h-2V3H7v2H5a2 2 0 0 0-2 2v1a5 5 0 0 0 4.400 4.940A5 5 0 0 0 11 15.900V19H7v2h10v-2h-4v-3.100a5 5 0 0 0 3.610-2.960A5 5 0 0 0 21 8V7a2 2 0 0 0-2-2zM5 8V7h2v3.820A3 3 0 0 1 5 8zm14 0a3 3 0 0 1-2 2.820V7h2z",
    bulb: "M9 21a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1H9zm3-19a7 7 0 0 0-4 12.740V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.260A7 7 0 0 0 12 2z",
  };
  const PLAY = "https://play.google.com/store/apps/details?id=com.xezene.app";
  const PAGE = location.origin + location.pathname.replace(/index\.html$/, "");
  const ANDROID = /Android/i.test(navigator.userAgent);
  const IPHONE = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const main = document.getElementById("main"), foot = document.getElementById("foot"), langs = document.getElementById("langs");
  let d = "s", t = T.s, stop = () => {};

  const digits = (x) => (d === "s" ? String(x).replace(/\d/g, (c) => "٠١٢٣٤٥٦٧٨٩"[c]) : String(x));
  const clock = (s) => digits(Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"));
  const who = (n) => (n ? `\u2068${n}\u2069` : t.friend);
  const h12 = (w) => (d === "k" ? w[0] + [...w.slice(1)].map((c) => KMR_LOW[KMR_UP.indexOf(c)] || c).join("") : w);

  /** Every text goes in as text, never as HTML. */
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "on") for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f);
      else if (k === "class") e.className = v;
      else e.setAttribute(k, v);
    }
    for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c);
    return e;
  }
  const SVG = "http://www.w3.org/2000/svg";
  function svg(tag, props, ...kids) {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(props || {})) e.setAttribute(k, v);
    e.append(...kids);
    return e;
  }
  const icon = (name) => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { d: ICON[name] }));
  const mark = (name, gold) => el("div", { class: "mark" + (gold ? " gold" : "") }, icon(name));
  const button = (label, onClick, cls = "btn") => el("button", { class: cls, type: "button", on: { click: onClick } }, label);

  function toast(text) {
    const e = document.getElementById("toast");
    e.textContent = text;
    e.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => e.classList.remove("show"), 2200);
  }

  // ---------- sound: short soft notes, made here ----------
  let audio = null;
  function note(freq, at = 0, len = 0.16, volume = 0.09) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + at;
      o.type = "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(volume, s + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, s + len);
      o.connect(g).connect(audio.destination);
      o.start(s);
      o.stop(s + len + 0.02);
    } catch (_) { /* silent */ }
  }
  const SCALE = [392, 440, 494, 587, 659, 784, 880, 988];
  const tick = (n) => note(SCALE[Math.min(n, SCALE.length) - 1] || 392);
  const good = () => [523, 659, 784].forEach((f, i) => note(f, i * 0.07, 0.24));
  const bad = () => { note(196, 0, 0.14); note(165, 0.09, 0.18); };
  const fanfare = () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.1, 0.4, 0.11));

  function confetti() {
    const box = el("div", { class: "confetti" });
    for (let i = 0; i < 46; i++) {
      const p = el("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = COLORS[i % COLORS.length];
      p.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      p.style.animationDelay = Math.random() * 0.5 + "s";
      box.append(p);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 4400);
  }

  // ---------- to the app ----------
  function playUrl(campaign, code) {
    const ref = `utm_source=friend&utm_medium=web&utm_campaign=${campaign}` + (code ? `&xz=${code}` : "");
    return PLAY + "&referrer=" + encodeURIComponent(ref);
  }
  /** Opens the app when it is there, else its page on Google Play. */
  const appUrl = (campaign, code) =>
    ANDROID ? `intent://p/${code || ""}#Intent;scheme=xezene;S.browser_fallback_url=${encodeURIComponent(playUrl(campaign, code))};end` : playUrl(campaign, code);

  /** Under a finished puzzle: the game itself. */
  function appPart(campaign) {
    if (IPHONE) return [el("p", { class: "note" }, t.more), el("p", { class: "note" }, t.android)];
    return [el("a", { class: "btn", href: appUrl(campaign, ""), id: "get" }, t.play), el("p", { class: "note" }, t.more)];
  }
  function footer(campaign, code) {
    foot.replaceChildren();
    if (IPHONE) return;
    foot.append(el("a", { href: playUrl(campaign, code), id: "download" }, t.play));
    // a phone with the app opens it by itself; chat apps with a browser of their own come here
    if (ANDROID && code) langs.append(el("a", { href: appUrl(campaign, code), id: "open" }, t.open));
  }

  async function shareText(text) {
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(text); } catch (_) {
      const a = el("textarea");
      a.value = text;
      document.body.append(a);
      a.select();
      document.execCommand("copy");
      a.remove();
    }
    toast(t.copied);
  }

  function popup(title, ...kids) {
    const box = el("div", { class: "done", role: "dialog", "aria-modal": "true", "aria-label": title }, el("div", { class: "pop" }, el("div", { class: "kilim" }), el("h2", {}, title), kids));
    main.append(box);
    return box;
  }

  // ---------- the letter wheel ----------
  function wheel(letters, { change, submit }) {
    const box = el("div", { class: "wheel" }), line = svg("polyline", { fill: "none", stroke: "#d9891a", "stroke-width": "4", "stroke-linecap": "round", "stroke-linejoin": "round" });
    box.append(svg("svg", { viewBox: "0 0 100 100" }, line));
    const n = letters.length, pos = letters.map((_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)];
    });
    const keys = letters.map((l, i) => {
      const e = el("i", { class: n > 8 ? "many" : "" }, l);
      e.style.left = pos[i][0] + "%";
      e.style.top = pos[i][1] + "%";
      box.append(e);
      return e;
    });
    let sel = [], held = false, finger = null;
    const draw = () => {
      keys.forEach((k, i) => k.classList.toggle("on", sel.includes(i)));
      line.setAttribute("points", [...sel.map((i) => pos[i]), ...(finger && sel.length ? [finger] : [])].map((p) => p.join(",")).join(" "));
    };
    const at = (e) => {
      const r = box.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
    };
    const reach = Math.min(14, n > 1 ? 36 * Math.sin(Math.PI / n) * 0.95 : 14);
    const touch = (p) => {
      const i = pos.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < reach);
      if (i < 0) return;
      if (!sel.includes(i)) { sel.push(i); tick(sel.length); }
      else if (sel.length > 1 && sel[sel.length - 2] === i) sel.pop();
      else return;
      change(sel.map((k) => letters[k]).join(""));
    };
    const end = (send) => {
      if (!held) return;
      held = false;
      finger = null;
      const word = sel.map((k) => letters[k]).join("");
      sel = [];
      draw();
      send && [...word].length > 1 ? submit(word) : change("");
    };
    box.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (held) return;
      held = true;
      sel = [];
      try { box.setPointerCapture(e.pointerId); } catch (_) { /* old browser */ }
      finger = at(e);
      touch(finger);
      draw();
    });
    box.addEventListener("pointermove", (e) => { if (held) { finger = at(e); touch(finger); draw(); } });
    box.addEventListener("pointerup", () => end(true));
    box.addEventListener("pointercancel", () => end(false));
    // a keyboard works too
    const key = (e) => {
      if (held || e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".done") || (e.target && e.target.tagName === "INPUT")) return;
      if (e.key === "Enter" && sel.length > 1) { const w = sel.map((k) => letters[k]).join(""); sel = []; draw(); submit(w); e.preventDefault(); return; }
      if (e.key === "Backspace") sel.pop();
      else {
        const c = normalize(e.key.length === 1 ? e.key : "", d), i = c ? letters.findIndex((l, k) => l === c && !sel.includes(k)) : -1;
        if (i < 0) return;
        sel.push(i);
        tick(sel.length);
      }
      change(sel.map((k) => letters[k]).join(""));
      draw();
    };
    document.addEventListener("keydown", key);
    return { box, off: () => document.removeEventListener("keydown", key) };
  }

  const preview = () => {
    const box = el("div", { class: "preview", "aria-live": "polite" });
    return { box, show(text, cls) { box.replaceChildren(); if (text) box.append(el("span", { class: cls || "" }, text)); } };
  };
  const bulb = (onClick) => el("button", { class: "round", type: "button", "aria-label": t.hint, id: "hint", on: { click: onClick } }, icon("bulb"));

  // ---------- a hidden word ----------
  function hiddenWord(p, code) {
    footer("word", code);
    const g = [...p.word], how = el("p", {}, t.how), pre = preview();
    const tiles = g.map(() => el("div", { class: "tile" })), row = el("div", { class: "tiles" }, tiles);
    row.style.setProperty("--t", `min(50px, calc((min(100vw, 520px) - 28px) / ${g.length} - 7px))`);
    let shown = 0, done = false;
    const solve = () => {
      if (done) return;
      done = true;
      good();
      pre.show(p.word, "good");
      tiles.forEach((x, i) => { x.className = "tile on"; x.textContent = g[i]; });
      setTimeout(() => {
        fanfare();
        confetti();
        popup(t.found, mark("heart"), el("p", { class: "big" }, h12(p.word)), el("p", { class: "greet" + ([...p.text].length > 40 ? " long" : "") }, p.text || t.greet[p.greeting]), el("p", {}, t.sender(who(p.from))), !IPHONE && el("p", { class: "lead" }, t.back), appPart("word_done"));
      }, 750);
    };
    const w = wheel(hiddenLetters(p.word), {
      change: (x) => { if (!done) pre.show(x); },
      submit: (x) => {
        if (done) return;
        if (x === p.word) solve();
        else { bad(); pre.show(x, "bad"); how.textContent = t.no; }
      },
    });
    stop = w.off;
    const hint = bulb(() => {
      if (done) return;
      note(880, 0, 0.3);
      tiles[shown].className = "tile on hint";
      tiles[shown].textContent = g[shown];
      if (++shown >= g.length) solve();
    });
    main.replaceChildren(el("div", { class: "card" }, el("h1", {}, t.from(who(p.from))), how), row, pre.box, el("div", { class: "wheelrow" }, w.box, hint));
  }

  // ---------- a level against a friend's time ----------
  const load = async (path) => {
    const r = await fetch(path);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  };

  async function timeToBeat(p, code) {
    footer("time", code);
    const cross = p.kind === "x", i = p.level - 1, file = await load(`data/${cross ? "cw" : "ws"}-${p.d}/${Math.floor(i / PER_FILE)}.json`);
    const lv = file && file[i % PER_FILE];
    if (!lv) return failed(t.missing, "time", code);
    const mine = el("b", {}, clock(0)), me = el("div", { class: "time me" }, el("span", {}, t.you), mine);
    let used = 0, since = 0, timer = 0, running = false;
    const now = () => Math.max(1, Math.floor((used + (since ? performance.now() - since : 0)) / 1000));
    const show = () => { const s = now(); mine.textContent = clock(s); me.classList.toggle("late", s > p.seconds); };
    // the clock rests while the page is in the background
    const away = () => {
      if (!running) return;
      if (document.hidden) { if (since) used += performance.now() - since; since = 0; } else if (!since) since = performance.now();
    };
    document.addEventListener("visibilitychange", away);
    const finish = () => {
      running = false;
      const s = now();
      if (since) used += performance.now() - since;
      since = 0;
      clearInterval(timer);
      mine.textContent = clock(s);
      setTimeout(() => {
        fanfare();
        const win = s < p.seconds;
        if (win) confetti();
        const name = el("input", { class: "field", maxlength: MAX_NAME, placeholder: t.name, "aria-label": t.name, autocomplete: "given-name" });
        const box = popup(win ? t.won : s === p.seconds ? t.tie : t.lost, mark(win ? "cup" : "clock", true), el("p", { class: "greet" }, t.mine(clock(s))), el("p", {}, `${who(p.from)}: ${clock(p.seconds)}`),
          s <= MAX_SECONDS && [name, button(t.callFriend, () => shareText(t.timeMsg(clock(s), PAGE + "#" + encode({ kind: p.kind, d: p.d, level: p.level, seconds: s, from: name.value }))), "btn blue")],
          appPart("time_done"), button(t.again, () => begin(box), "quiet"));
      }, 700);
    };
    const game = (cross ? crossBoard : searchBoard)(lv, () => running, finish);
    stop = () => { clearInterval(timer); document.removeEventListener("visibilitychange", away); game.off(); };
    const begin = (box) => {
      box.remove();
      used = 0;
      game.reset();
      running = true;
      since = performance.now();
      show();
      clearInterval(timer);
      timer = setInterval(show, 250);
    };
    main.replaceChildren(el("div", { class: "times" }, el("div", { class: "time" }, el("span", {}, who(p.from)), el("b", {}, clock(p.seconds))), me), ...game.nodes);
    const intro = popup(t.beat, mark("clock", true), el("p", {}, el("b", {}, t.calls(who(p.from)))), el("p", { class: "small" }, `${cross ? t.cross : t.search} · ${t.level(digits(p.level))}`), el("p", {}, t.rule(digits(lv.w.length), clock(p.seconds))), button(t.go, () => begin(intro)));
  }

  /** The letters come with reset(), when the clock starts. */
  function searchBoard(lv, running, finish) {
    const n = lv.s, grid = lv.g.map((r) => [...r]);
    const words = lv.w.map(([word, r, c, dr, dc]) => { const k = [...word].length - 1; return { word, a: [r, c], b: [r + dr * k, c + dc * k] }; });
    const listed = [...words].sort((a, b) => a.word.length - b.word.length || (a.word < b.word ? -1 : 1));
    let found = [];
    const chips = listed.map((w) => el("span", {}, w.word)), cells = el("div", { class: "cells" });
    cells.style.gridTemplate = `repeat(${n},1fr)/repeat(${n},1fr)`;
    const lines = svg("g"), dragLine = svg("line", { "stroke-width": ".78", "stroke-linecap": "round", opacity: "0" });
    const board = el("div", { class: "grid" }, svg("svg", { viewBox: `0 0 ${n} ${n}` }, lines, dragLine), cells);
    const put = (line, a, b, color) => {
      for (const [k, v] of Object.entries({ x1: a[1] + 0.5, y1: a[0] + 0.5, x2: b[1] + 0.5, y2: b[0] + 0.5, stroke: color })) line.setAttribute(k, v);
    };

    const read = (a, b) => {
      const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]), len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      let s = "";
      for (let k = 0; k <= len; k++) s += grid[a[0] + dr * k][a[1] + dc * k];
      return s;
    };
    const same = (x, y) => x[0] === y[0] && x[1] === y[1];
    const pick = (a, b) => {
      const text = read(a, b), rev = [...text].reverse().join("");
      const w = words.find((x) => (same(x.a, a) && same(x.b, b)) || (same(x.a, b) && same(x.b, a))) || words.find((x) => x.word === text || x.word === rev);
      if (!w) { if ([...text].length > 1) bad(); return; }
      if (found.includes(w.word)) return;
      const color = COLORS[found.length % COLORS.length], line = svg("line", { "stroke-width": ".78", "stroke-linecap": "round", opacity: ".45" });
      put(line, a, b, color);
      lines.append(line);
      found.push(w.word);
      const chip = chips[listed.indexOf(w)];
      chip.className = "found";
      chip.style.background = color;
      good();
      if (found.length === words.length) finish();
    };
    let from = null, to = null;
    const spot = (e) => {
      const r = cells.getBoundingClientRect();
      return [((e.clientY - r.top) / r.height) * n, ((e.clientX - r.left) / r.width) * n];
    };
    const snap = (p) => {
      const dy = p[0] - from[0] - 0.5, dx = p[1] - from[1] - 0.5;
      if (dx * dx + dy * dy < 0.25) return from;
      const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), dr = Math.round(Math.sin((k * Math.PI) / 4)), dc = Math.round(Math.cos((k * Math.PI) / 4));
      let len = Math.round(Math.hypot(dx, dy) / (dr && dc ? Math.SQRT2 : 1));
      const inside = () => { const r = from[0] + dr * len, c = from[1] + dc * len; return r >= 0 && c >= 0 && r < n && c < n; };
      while (len > 0 && !inside()) len--;
      return [from[0] + dr * len, from[1] + dc * len];
    };
    const over = (send) => {
      if (!from) return;
      const a = from, b = to;
      from = null;
      dragLine.setAttribute("opacity", "0");
      if (send && running()) pick(a, b);
    };
    board.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!running() || from) return;
      const s = spot(e).map(Math.floor);
      if (s.some((x) => x < 0 || x >= n)) return;
      try { board.setPointerCapture(e.pointerId); } catch (_) { /* old browser */ }
      from = to = s;
      put(dragLine, from, to, COLORS[found.length % COLORS.length]);
      dragLine.setAttribute("opacity", ".55");
      tick(1);
    });
    board.addEventListener("pointermove", (e) => {
      if (!from) return;
      const q = snap(spot(e));
      if (!same(q, to)) { to = q; put(dragLine, from, to, COLORS[found.length % COLORS.length]); tick([...read(from, to)].length); }
    });
    board.addEventListener("pointerup", () => over(true));
    board.addEventListener("pointercancel", () => over(false));
    const reset = () => {
      found = [];
      lines.replaceChildren();
      chips.forEach((c) => { c.className = ""; c.style.background = ""; });
      cells.replaceChildren(...grid.flat().map((c) => el("i", {}, c)));
      cells.style.fontSize = `min(${(62 / n).toFixed(2)}cqw, 30px)`;
    };
    return { nodes: [el("div", { class: "card words" }, chips), el("div", { class: "tiles" }), board], reset, off() {} };
  }

  // ---------- a crossword against a friend's time ----------
  function crossBoard(lv, running, finish) {
    const words = lv.w.map(([word, dir, r, c]) => ({ word, cells: [...word].map((ch, i) => [ch, dir === "V" ? r + i : r, dir === "V" ? c : d === "s" ? c - i : c + i]) }));
    const tiles = new Map(), board = el("div", { class: "cross" }), pre = preview(), row = el("div", { class: "wheelrow" });
    const room = el("div", { class: "crossbox" }, board);
    board.style.gridTemplate = `repeat(${lv.r},var(--t))/repeat(${lv.c},var(--t))`;
    // the board takes the room that the wheel leaves
    const fit = () => board.style.setProperty("--t", Math.max(12, Math.min(50, (room.clientWidth - 4 * (lv.c - 1)) / lv.c, (room.clientHeight - 4 * (lv.r - 1)) / lv.r)) + "px");
    const watch = new ResizeObserver(fit);
    watch.observe(room);
    for (const w of words) for (const [, r, c] of w.cells) if (!tiles.has(r + "," + c)) {
      const x = el("div", { class: "tile" });
      x.style.gridArea = `${r + 1}/${c + 1}`;
      tiles.set(r + "," + c, x);
      board.append(x);
    }
    let found = new Set(), w = null;
    const submit = (x) => {
      if (!running()) return;
      const hit = words.find((k) => k.word === x);
      if (!hit) { bad(); pre.show(x, "bad"); return; }
      if (found.has(x)) { tick(2); pre.show(x); return; }
      found.add(x);
      good();
      pre.show(x, "good");
      for (const [ch, r, c] of hit.cells) { const e = tiles.get(r + "," + c); e.textContent = ch; e.classList.add("on"); }
      // a word can also be filled in by the ones that cross it
      for (const k of words) if (k.cells.every(([, r, c]) => tiles.get(r + "," + c).textContent)) found.add(k.word);
      if (found.size === words.length) finish();
    };
    const reset = () => {
      found = new Set();
      pre.show("");
      for (const e of tiles.values()) { e.textContent = ""; e.classList.remove("on"); }
      if (w) w.off();
      w = wheel(lv.l, { change: (x) => pre.show(x), submit });
      row.replaceChildren(w.box);
    };
    row.append(el("div", { class: "wheel" }));
    return { nodes: [room, pre.box, row], reset, off() { watch.disconnect(); if (w) w.off(); } };
  }

  // ---------- proverbs ----------
  const store = {
    get(id) { try { return localStorage.getItem("p." + id); } catch (_) { return null; } },
    set(id, v) { try { localStorage.setItem("p." + id, v); } catch (_) { /* private window */ } },
  };

  async function proverb(p, code, slot, message) {
    footer("proverb", code);
    const all = await load(`data/proverbs-${d}.json`);
    let q;
    if (p) {
      q = all.find((x) => x.id === p.id);
      if (!q) return failed(t.missing, "proverb", code);
    } else {
      const now = new Date(), day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 1)) / 864e5);
      q = all[(((day * 2 + slot) % all.length) + all.length) % all.length];
    }
    const glyphs = q.words.map((w) => [...w]), solved = glyphs.map((g) => g.length <= 2), wrong = glyphs.map(() => 0), hints = glyphs.map(() => 0);
    let active = solved.indexOf(false), w = null;
    const how = el("p", {}, t.phow), pre = preview(), board = el("div", { class: "board" }), row = el("div", { class: "wheelrow" });
    const card = el("div", { class: "card" }, el("div", { class: "label" }, `${p ? t.proverb : t.today + (slot ? " · " + digits(2) : "")} · ${t.clue}`), el("h1", {}, q.clue), how);
    const longest = Math.max(...glyphs.map((g) => g.length));
    // Tiles as big as the screen allows; a long proverb takes some room from the wheel.
    const fit = () => {
      const widest = Math.min(36, (Math.min(innerWidth, 520) - 50) / longest - 3);
      for (const [round, least] of [[300, 26], [260, 24], [225, 22], [200, 14]]) {
        row.style.setProperty("--w", round + "px");
        for (let size = widest; size >= least || size === widest; size -= 1) {
          board.style.setProperty("--t", size + "px");
          if (document.documentElement.scrollHeight <= innerHeight) return;
        }
      }
    };
    const paint = () => board.replaceChildren(...glyphs.map((g, i) => {
      const tiles = g.map((c, k) => el("span", { class: "tile" + (solved[i] ? " on" : k < hints[i] ? " on hint" : "") }, solved[i] || k < hints[i] ? c : ""));
      return el("button", { type: "button", class: "word" + (i === active ? " active" : ""), on: { click: () => { if (!solved[i]) choose(i); } } }, tiles);
    }));
    const choose = (i) => {
      active = i;
      if (w) w.off();
      pre.show("");
      paint();
      w = i < 0 ? null : wheel(hiddenLetters(q.words[i]), {
        change: (x) => pre.show(x),
        submit: (x) => {
          if (x === q.words[active]) solve(active);
          else { bad(); wrong[active]++; pre.show(x, "bad"); how.textContent = t.no; }
        },
      });
      if (w) row.replaceChildren(w.box, bulb(() => {
        note(880, 0, 0.3);
        if (++hints[active] >= glyphs[active].length) solve(active);
        else paint();
      }));
    };
    const solve = (i) => {
      solved[i] = true;
      good();
      const word = q.words[i];
      let next = -1;
      for (let k = 1; k <= solved.length && next < 0; k++) if (!solved[(i + k) % solved.length]) next = (i + k) % solved.length;
      choose(next);
      pre.show(word, "good");
      if (next < 0) {
        const marks = glyphs.map((g, k) => (g.length <= 2 ? "" : hints[k] ? "o" : wrong[k] ? "y" : "g")).join("");
        store.set(q.id, marks || "-");
        setTimeout(() => { fanfare(); confetti(); result(marks); }, 650);
      }
    };
    const result = (marks) => {
      const squares = [...marks].map((m) => ({ g: "🟩", y: "🟨", o: "🟧" })[m] || "").join("");
      const first = [...marks].filter((m) => m === "g").length, line = t.line(digits(first), digits(marks.length));
      const link = PAGE + "#" + encode({ kind: "p", d, id: q.id });
      popup(t.solved, el("p", { class: "greet" }, q.text), squares && el("div", { class: "squares" + (marks.length > 7 ? " many" : ""), "aria-hidden": "true" }, squares), squares && el("p", {}, line),
        button(t.share, () => shareText(`${t.proverb}\n${squares}\n${line}\n${t.can}\n${t.tag}\n${link}`), "btn blue"),
        !p && slot === 0 ? button(t.next, () => open(null, 1)) : appPart("proverb_done"),
        !p && slot === 1 ? el("p", { class: "note" }, t.tomorrow) : null);
    };
    window.addEventListener("resize", fit);
    stop = () => { if (w) w.off(); window.removeEventListener("resize", fit); };
    main.replaceChildren(...[message && el("p", {}, message), card, board, pre.box, row].filter(Boolean));
    const before = store.get(q.id);
    if (before !== null && !p) {
      solved.fill(true);
      choose(-1);
      result(before.replace(/[^gyo]/g, ""));
    } else if (active < 0) {
      paint();
      result("");
    } else choose(active);
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
  }

  function failed(text, campaign, code) {
    footer(campaign, code);
    main.replaceChildren(el("div", { class: "card" }, el("h1", {}, text), el("p", {}, t.more)), el("div", { class: "tiles" }), el("div", {}, button(t.again, () => location.reload(), "btn blue")));
  }

  // ---------- start ----------
  function language(x) {
    d = x;
    t = T[x];
    document.documentElement.lang = x === "s" ? "ckb" : "kmr";
    document.documentElement.dir = x === "s" ? "rtl" : "ltr";
    document.getElementById("brand").textContent = t.brand;
  }

  function open(p, slot = 0, message) {
    stop();
    stop = () => {};
    document.querySelectorAll(".confetti").forEach((c) => c.remove());
    langs.replaceChildren();
    const code = p ? encode(p) : "";
    if (p) language(p.d);
    else for (const [x, label] of [["s", "سۆرانی"], ["k", "Kurmancî"]]) langs.append(el("button", { type: "button", "aria-pressed": String(x === d), on: { click: () => { if (x !== d) { language(x); try { localStorage.setItem("lang", x); } catch (_) { /* fine */ } open(null, 0); } } } }, label));
    window.scrollTo(0, 0);
    const failNet = () => failed(t.net, "error", code);
    if (p && p.kind === "w") hiddenWord(p, code);
    else if (p && (p.kind === "t" || p.kind === "x")) timeToBeat(p, code).catch(failNet);
    else proverb(p, code, slot, message).catch(failNet);
  }

  function begin() {
    const code = location.hash.slice(1), p = decode(code);
    if (!p) {
      let saved = null;
      try { saved = localStorage.getItem("lang"); } catch (_) { /* fine */ }
      language(saved === "s" || saved === "k" ? saved : (navigator.languages || [navigator.language]).some((l) => /^(ckb|ar|fa)/i.test(l)) ? "s" : (navigator.languages || []).some((l) => /^(ku|kmr|tr)/i.test(l)) ? "k" : "s");
    }
    open(p, 0, code && !p ? t.bad : null);
  }
  window.addEventListener("hashchange", begin);
  begin();
}

if (typeof module !== "undefined") module.exports = { decode, encode, hiddenLetters, textHash, cleanName, cleanMessage, normalize };
