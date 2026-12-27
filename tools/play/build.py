"""Makes the data of the browser puzzle page (docs/p/) from the app's repository, so that a link
opens the same level and the same proverb in both.

    pip install fonttools brotli    (and Dart, "dart" of the Flutter SDK)
    python3 tools/play/build.py ../kurdish-crossword

Run it again after the crossword or word search levels, the proverbs (also extra/*/proverbs.json), the
corrections in v1/ and extra/*/words.json or the blocked words change. Writes:
    docs/p/data/ws-<s|k>/<n>.json     50 word search levels per file
    docs/p/data/cw-<s|k>/<n>.json     50 crossword levels per file, without the extra words
    docs/p/data/proverbs-<s|k>.json   the daily proverbs, in the app's order
    docs/p/data/gulcin-<s|k>/<n>.json the poems and proverbs that can be locked, by their id
    docs/p/emoji.js                   the pictures a proverb can be written with
    docs/p/blocked.js                 hashes of words that never open
    docs/p/*.woff2                    the app's fonts, only the letters in use
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parents[2]
APP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE.parent / "kurdish-crossword").resolve()
OUT = HERE / "docs/p"
PER_FILE = 50

sys.path.insert(0, str(APP / "tools/crossword_generator"))
from kurdish import normalize  # noqa: E402


def fnv36(s):
    """textId of the app (lib/features/friends/blocked_words.dart)."""
    h = 0x811C9DC5
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xFFFFFFFF
    out = ""
    while h:
        h, r = divmod(h, 36)
        out = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + out
    return out or "0"


def dump(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def corrected(levels, patch):
    """The levels with a correction of v1/ applied, as the app applies it."""
    if patch.exists():
        p = json.loads(patch.read_text(encoding="utf-8"))
        assert set(p) <= {"key", "upsert", "remove"} and p["key"] == "n" and not p.get("remove"), f"unknown patch: {set(p)}"
        at = {lv["n"]: i for i, lv in enumerate(levels)}
        for lv in p["upsert"]:
            # square tables for older versions; the app keeps its own, taller ones (content_store.dart)
            if "s" in lv and "g" in lv and lv["n"] in at and "s" not in levels[at[lv["n"]]]:
                continue
            if lv["n"] in at:
                levels[at[lv["n"]]] = lv
            else:
                levels.append(lv)
    assert [lv["n"] for lv in levels] == list(range(1, len(levels) + 1))
    return levels


def respelled(levels, d, name):
    """The levels with the wrong_word corrections of extra/<d>/words.json, made by the app's own code."""
    fixes = []
    for w in json.loads((HERE / f"extra/{d}/words.json").read_text(encoding="utf-8"))["items"]:
        wrong, right = normalize(w.get("wrong_word", "").strip(), d), normalize(w.get("word", "").strip(), d)
        if wrong and right and wrong != right and not re.search(r"\s", w["word"].strip()):
            fixes.append([wrong, right])
    if not fixes:
        return levels
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        (tmp / "levels").write_text("\n".join(json.dumps(lv, ensure_ascii=False, separators=(",", ":")) for lv in levels), encoding="utf-8")
        (tmp / "fixes").write_text(json.dumps(fixes, ensure_ascii=False), encoding="utf-8")
        shutil.copy(APP / "lib/data/cloud/word_fixes.dart", tmp / "word_fixes.dart")
        (tmp / "main.dart").write_text(
            "import 'dart:convert';\nimport 'dart:io';\nimport 'word_fixes.dart';\n"
            "void main(List<String> a) {\n"
            "  final fixes = [for (final f in jsonDecode(File('${a[0]}/fixes').readAsStringSync()) as List) WordFix(f[0] as String, f[1] as String)];\n"
            "  File('${a[0]}/out').writeAsStringSync(applyWordFixes(File('${a[0]}/levels').readAsStringSync(), a[1], fixes));\n"
            "}\n",
            encoding="utf-8",
        )
        subprocess.run(["dart", str(tmp / "main.dart"), str(tmp), f"{d}/{name}"], check=True)
        out = [json.loads(line) for line in (tmp / "out").read_text(encoding="utf-8").split("\n")]
    changed = [new["n"] for old, new in zip(levels, out, strict=True) if old != new]
    print(d, name, len(changed), "levels respelled", changed[:20])
    return out


for kind in ("ws", "cw", "gulcin"):
    for old in (OUT / "data").glob(kind + "-*"):
        shutil.rmtree(old)
for short, d in (("s", "sorani"), ("k", "kurmanji")):
    levels = corrected(json.loads((APP / f"assets/data/{d}/wordsearch.json").read_text(encoding="utf-8")), HERE / f"v1/{d}/wordsearch.json.patch")
    levels = respelled(levels, d, "wordsearch.json")
    for i in range(0, len(levels), PER_FILE):
        dump(OUT / f"data/ws-{short}/{i // PER_FILE}.json", [{"g": lv["g"], "w": lv["w"]} for lv in levels[i : i + PER_FILE]])
    cross = corrected(json.loads((APP / f"assets/data/{d}/levels.json").read_text(encoding="utf-8")), HERE / f"v1/{d}/levels.json.patch")
    cross = respelled(cross, d, "levels.json")
    for i in range(0, len(cross), PER_FILE):
        part = [{"l": lv["letters"], "r": lv["rows"], "c": lv["cols"], "w": [[w["w"], w["d"], w["r"], w["c"]] for w in lv["words"]]} for lv in cross[i : i + PER_FILE]]
        dump(OUT / f"data/cw-{short}/{i // PER_FILE}.json", part)

    proverbs = json.loads((APP / f"assets/data/{d}/proverbs.json").read_text(encoding="utf-8"))
    extra = HERE / f"extra/{d}/proverbs.json"
    for x in json.loads(extra.read_text(encoding="utf-8"))["items"] if extra.exists() else []:
        text = x.get("proverb", "").strip()
        if not text:
            continue
        item = {"text": text, "clue": x.get("clue", "").strip(), "words": [w for w in (normalize(w, d) for w in text.split()) if w]}
        same = [i for i, q in enumerate(proverbs) if q["text"] == text]
        if same:
            proverbs[same[0]] = item
        else:
            proverbs.append(item)
    dump(OUT / f"data/proverbs-{short}.json", [{"id": fnv36(q["text"]), **q} for q in proverbs])
    # the ones the app offers (lockable in send_poem_screen.dart), without texts of living authors
    poems = json.loads((APP / f"assets/data/{d}/gulcin.json").read_text(encoding="utf-8"))
    more = HERE / f"extra/{d}/gulcin.json"
    poems += [{**g, "cat": g.get("category", "")} for g in (json.loads(more.read_text(encoding="utf-8"))["items"] if more.exists() else []) if g.get("id") and g.get("text")]
    files = [{} for _ in range(16)]
    for g in poems:
        if g["cat"] in ("poem", "proverb") and not g.get("modern") and len(g["text"]) <= 220:
            files[int(fnv36(g["id"]), 36) % 16][g["id"]] = [g["text"], g.get("author", "")]
    for i, f in enumerate(files):
        dump(OUT / f"data/gulcin-{short}/{i}.json", f)
    print(d, sum(map(len, files)), "poems and proverbs that can be locked")
    print(d, len(levels), "word search levels,", len(cross), "crosswords,", len(proverbs), "proverbs")

hashes = re.findall(r"0x[0-9a-f]{8}", (APP / "lib/features/friends/blocked_words.dart").read_text(encoding="utf-8").split("const _blocked", 1)[1])
(OUT / "blocked.js").write_text("// Made by tools/play/build.py. Hashes of crude words, see play.js.\nconst BLOCKED = new Set([" + ",".join(str(int(h, 16)) for h in hashes) + "]);\n")
print(len(hashes), "blocked words")

emojis = " ".join(re.findall(r"^  '([^']+)',$", (APP / "lib/features/friends/emojis.dart").read_text(encoding="utf-8"), re.M))
(OUT / "emoji.js").write_text(
    "// Made by tools/play/build.py from the app's emojis.dart.\nconst EMOJIS = new Set(" + json.dumps(emojis, ensure_ascii=False) + ".split(\" \"));\n", encoding="utf-8")
print(len(emojis.split(" ")), "pictures")

FONTS = {
    "vazirmatn": ("Vazirmatn-Variable.ttf", "U+0020-007E,U+00AB,U+00BB,U+00B7,U+2022,U+060C,U+061B,U+061F,U+0621-064A,U+0660-0669,U+067E,U+0686,U+0695,U+0698,U+06A4,U+06A9,U+06AF,U+06B5,U+06BE,U+06C1,U+06C6,U+06CC,U+06CE,U+06D5,U+200C-200F,U+2068,U+2069"),
    "nunito": ("Nunito-Variable.ttf", "U+0020-007E,U+00A0-017F,U+2013,U+2019,U+2022,U+2026"),
}
for name, (file, letters) in FONTS.items():
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(APP / "assets/fonts" / file), f"--unicodes={letters}", "--flavor=woff2", "--layout-features=*", f"--output-file={OUT / (name + '.woff2')}"], check=True)
shutil.copy(APP / "assets/fonts/OFL.txt", OUT / "OFL.txt")
