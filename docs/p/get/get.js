"use strict";
/* The link under texts and pictures shared from the app: get/#PLACE-DIALECT, such as #city-s.
   A phone with the app (1.2.0 or later) opens the app and never sees this page. The others get
   one button, which still opens the app when it is there, or else its page on Google Play.
   The texts are those of ../play.js: ../*.woff2 hold only the letters used there. */
{
  const T = {
    s: { lang: "ckb", dir: "rtl", brand: "خەزێنە", more: "هەزاران وشە و مەتەڵی کوردی، بەخۆڕایی", get: "خەزێنە دابەزێنە", open: "لە ئەپەکەدا بیکەرەوە", today: "پەندی ئەمڕۆ", android: "خەزێنە ئێستا بۆ ئەندرۆیدە" },
    k: { lang: "kmr", dir: "ltr", brand: "Xezêne", more: "Bi hezaran peyv û mamikên kurdî, belaş", get: "Xezêneyê daxe", open: "Di sepanê de veke", today: "Gotina îro", android: "Xezêne niha ji bo Androidê ye" },
  };
  const ANDROID = /Android/i.test(navigator.userAgent);
  const IPHONE = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const [, place = "app", d = "s"] = location.hash.match(/^#([a-z]{1,20})-([sk])$/) || [];
  const t = T[d];
  const play = "https://play.google.com/store/apps/details?id=com.xezene.app&referrer=" + encodeURIComponent(`utm_source=share&utm_medium=app&utm_campaign=${place}`);
  const app = ANDROID ? `intent://p/#Intent;scheme=xezene;S.browser_fallback_url=${encodeURIComponent(play)};end` : play;

  const el = (tag, props, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };
  document.documentElement.lang = t.lang;
  document.documentElement.dir = t.dir;
  document.title = t.brand;
  document.getElementById("brand").textContent = t.brand;
  document.getElementById("main").append(
    el("div", { className: "pop get" },
      el("div", { className: "kilim" }),
      el("img", { src: "../icon.png", alt: "", width: 96, height: 96 }),
      el("h2", {}, t.brand),
      el("p", {}, t.more),
      IPHONE ? el("p", { className: "note" }, t.android) : el("a", { className: "btn", id: "get", href: app }, t.get),
      ANDROID ? el("a", { className: "btn blue", id: "open", href: app }, t.open) : "",
      // the browser page without a puzzle is the proverb of the day
      el("a", { className: "quiet", id: "today", href: "../" }, t.today)),
  );
}
