// The page must read the links of the app: node tools/play/check.js
// The same examples stand in test/friends_test.dart of the app.
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const dir = path.join(__dirname, "../../docs/p");
global.EMOJIS = new Function(fs.readFileSync(path.join(dir, "emoji.js"), "utf8") + "return EMOJIS")();
global.BLOCKED = new Function(fs.readFileSync(path.join(dir, "blocked.js"), "utf8") + "return BLOCKED")();
const { guessChoices, poemWord, poemWords, decode, encode, hiddenLetters, textHash, cleanName, cleanMessage, normalize } = require(path.join(dir, "play.js"));

const examples = {
  "MXx3fGt8RVbDjk58MnxBemFk": { kind: "w", d: "k", word: "EVÎN", greeting: 2, from: "Azad", text: "" },
  "MXx3fHN82KbbldmI24zZhnwwfNim2KfYstin2K8": { kind: "w", d: "s", word: "ئەوین", greeting: 0, from: "ئازاد", text: "" },
  "MXx3fGt8RVbDjk58MHxBemFkfEJpIHjDqnIgaGF0w64sIGhldmFsw6ogbWluISDwn4y3": { kind: "w", d: "k", word: "EVÎN", greeting: 0, from: "Azad", text: "Bi xêr hatî, hevalê min! 🌷" },
  "MXx3fHN82KbbldmI24zZhnwwfHzahtin2YjbldqV247YqtmFIDop": { kind: "w", d: "s", word: "ئەوین", greeting: 0, from: "", text: "چاوەڕێتم :)" },
  "MXx4fHN8MjUwfDYxfNiz2KfYsdin": { kind: "x", d: "s", level: 250, seconds: 61, from: "سارا" },
  "MXx0fGt8MTJ8ODN8": { kind: "t", d: "k", level: 12, seconds: 83, from: "" },
  "MXxnfGt8eHw5fMWew65yw65ufDQxfEF6YWR8NTJ8fDYw": { kind: "g", d: "k", game: "x", level: 9, times: [{ name: "Şîrîn", seconds: 41 }, { name: "Azad", seconds: 52 }, { name: "", seconds: 60 }] },
  "MXxnfHN8dHwyNTB82LPYp9ix2Kd8NjF82KbYp9iy2KfYr3w3MA": { kind: "g", d: "s", game: "t", level: 250, times: [{ name: "سارا", seconds: 61 }, { name: "ئازاد", seconds: 70 }] },
  "MXxtfGt8MWZ3enNkeXzwn4yz8J-UpfCfkqp8QXphZA": { kind: "m", d: "k", id: "1fwzsdy", emojis: "🌳🔥💪", from: "Azad" },
  "MXxvfHN8Yzc4NDJhZjFmYXwzfDV82LPYp9ix2Kc": { kind: "o", d: "s", id: "c7842af1fa", gap: 3, greeting: 5, from: "سارا", text: "" },
  "MXxvfGt8ZTgzY2QzMjEzYnwwfDB8QXphZHxKaSBibyB0ZQ": { kind: "o", d: "k", id: "e83cd3213b", gap: 0, greeting: 0, from: "Azad", text: "Ji bo te" },
  "MXxufHN82KbYp9iy2KfYry52LjAuNCzYptuV2YjbjNmGLmguMC40LNio2KfYsdin2YYuaC4zLjUs2LPYp9ix2Kcudi4yLjJ8MXzYs9in2LHYpw": { kind: "n", d: "s", words: [["ئازاد", "V", 0, 4], ["ئەوین", "H", 0, 4], ["باران", "H", 3, 5], ["سارا", "V", 2, 2]], greeting: 1, from: "سارا", text: "" },
  "MXxwfHN8YWJjMTI": { kind: "p", d: "s", id: "abc12" },
};
for (const [code, p] of Object.entries(examples)) {
  assert.deepStrictEqual(decode(code), p);
  assert.strictEqual(encode(p), code);
}
const b = (s) => Buffer.from(s).toString("base64url");
for (const bad of ["1|w|k|EVÎN|9|A", "1|w|k|evîn|0|A", "1|w|k|EV|0|A", "1|w|k|AAAA|0|A", "1|w|x|EVÎN|0|A", "2|w|k|EVÎN|0|A", "1|t|k|0|10|", "1|t|k|1|3600|", "1|p|k|", "1|w|k|OROSPU|0|A", "1|g|k|x|9|A|10", "1|g|k|q|9|A|10|B|11", "1|g|k|x|9|A|10|B|0", "1|m|k|abc|🐺|A", "1|m|k|abc|🐺🍺|A", "1|n|k|AZAD.h.0.0,EVÎN.h.2.0|0|A", "1|n|k|AZAD.h.0.0,EVÎN.h.0.0,BARAN.h.2.0|0|A", "1|n|k|AZAD.h.0.0,EVÎN.h.2.14,BARAN.h.4.0|0|A", "1|o|k||1|0|A", "1|o|k|abc|-1|0|A"]) assert.strictEqual(decode(b(bad)), null, bad);
assert.strictEqual(normalize("هیوا", "s"), "ھیوا");
assert.ok(!/[|<>/:]/.test(cleanName("a|<b> https://x")));
assert.strictEqual(cleanMessage(" a|b\n https://x.y www.z.com :) 10:30 "), "a b x.y z.com :) 10:30");
assert.strictEqual(cleanMessage("orospu"), "");
{
  const long = { kind: "w", d: "s", word: "ئەستێرەکان".slice(0, 7), greeting: 0, from: "ش".repeat(18), text: "👨‍👩‍👧".repeat(24) }, code = encode(long);
  assert.ok(code.length <= 900, code.length);
  assert.deepStrictEqual(decode(code), long);
}
for (let level = 1; level < 1500; level++) for (const from of ["", "سارا", "Şîrîn", "Hêvî?", "x~"]) {
  const p = { kind: "t", d: "s", level, seconds: 1 + (level % 90), from }, code = encode(p);
  assert.ok(/[A-Za-z0-9]$/.test(code));
  assert.deepStrictEqual(decode(code), p);
}
// a wheel holds ten letters, as in the app (maxHidden in friend_link.dart)
const ten = { kind: "w", d: "k", word: "KURDISTANÊ", greeting: 0, from: "", text: "" };
assert.deepStrictEqual(decode(encode(ten)), ten);
assert.strictEqual(decode(encode({ ...ten, word: "KURDISTANÊK" })), null);
// every level and proverb of the data is there and whole
for (const d of "sk") {
  let n = 0;
  for (let i = 0; fs.existsSync(path.join(dir, `data/ws-${d}/${i}.json`)); i++) for (const lv of JSON.parse(fs.readFileSync(path.join(dir, `data/ws-${d}/${i}.json`), "utf8"))) {
    n++;
    for (const [w, r, c, dr, dc] of lv.w) assert.strictEqual([...w].map((_, k) => [...lv.g[r + dr * k]][c + dc * k]).join(""), w, `${d} ${n} ${w}`);
  }
  let cross = 0;
  for (let i = 0; fs.existsSync(path.join(dir, `data/cw-${d}/${i}.json`)); i++) for (const lv of JSON.parse(fs.readFileSync(path.join(dir, `data/cw-${d}/${i}.json`), "utf8"))) {
    cross++;
    const at = {};
    for (const [w, way, r, c] of lv.w) {
      const left = [...lv.l];
      [...w].forEach((ch, k) => {
        const y = way === "V" ? r + k : r, x = way === "V" ? c : d === "s" ? c - k : c + k, name = `${d} ${cross} ${w}`;
        assert.ok(y >= 0 && y < lv.r && x >= 0 && x < lv.c, name);
        assert.strictEqual(at[y + "," + x] || ch, ch, name);
        at[y + "," + x] = ch;
        assert.ok(left.includes(ch), name);
        left.splice(left.indexOf(ch), 1);
      });
    }
  }
  const proverbs = JSON.parse(fs.readFileSync(path.join(dir, `data/proverbs-${d}.json`), "utf8"));
  assert.strictEqual(new Set(proverbs.map((q) => q.id)).size, proverbs.length);
  for (const q of proverbs) {
    assert.strictEqual(textHash(q.text).toString(36), q.id);
    for (const w of q.words) if ([...w].length > 2) assert.notStrictEqual(hiddenLetters(w).join(""), w, w);
  }
  console.log(d, n, "word search levels,", cross, "crosswords,", proverbs.length, "proverbs");
}
for (const d of "sk") {
  let n = 0;
  for (let i = 0; i < 16; i++) for (const [id, [text]] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, `data/gulcin-${d}/${i}.json`), "utf8")))) {
    assert.strictEqual(textHash(id) % 16, i);
    if (poemWords(text).flat().some((w) => poemWord(w, d))) n++;
  }
  assert.ok(n > 800, d); // as in test/friends_test.dart of the app
  console.log(d, n, "poems and proverbs to lock");
}
assert.strictEqual(poemWord("«Evîn,", "k"), "EVÎN");
assert.deepStrictEqual(guessChoices(5, 109, "1fwzsdy"), { options: [5, 50, 10, 19], answer: 0 });
// letters laid out as in the app, compared by test/friends_test.dart
console.log(hiddenLetters("DILXWEŞ").join(""), hiddenLetters("ئەستێرە").join(""));
