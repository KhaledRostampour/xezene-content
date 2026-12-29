# extra/: content you edit by hand

Every file here has `"items": [ ... ]`. Each `{ ... }` is one item. To add one: copy the example, paste it after a comma, change the text, Commit. To remove one: delete it (watch the commas). The `"about"` line is only a note for you.

Phones pick changes up about 5 minutes after you commit (backup mirrors can take up to 12 hours). On the phone: Settings → "new content", then close the app fully and open it again.

Rules the app follows:
- Same `id` (or same word / proverb text) as something already in the app = that item is **fixed**. New id = **added**.
- A file with a JSON typo is ignored; the phone keeps the last good copy.
- Deleting a whole file removes everything it added.

## Fields

**sorani/words.json, kurmanji/words.json** (meanings shown in the crossword's word list)
- `word` the Kurdish word (Kurmanji in normal or capital letters, both work)
- `english`, `meaning` (in the same dialect), `other_dialect` (the word in the other dialect)
- `wrong_word` (only to correct a spelling): the word exactly as the game shows it now. `word` is then the right spelling.
  Every crossword and word search level with the wrong word is changed to the right one, with the letters it needs, and players keep their progress. Example:

      {
        "word": "کەرەم",
        "wrong_word": "کەرم",
        "english": "Forgiveness",
        "meaning": "بەخشین",
        "other_dialect": "kerem"
      }

  Both must be one word without spaces; `word` needs 3 to 10 letters. If the right word is already in the same level, or there is no room for it, the wrong word is taken out of that level. Leave the item in the file: deleting it brings the old spelling back. Works in app versions after 1.0.0 (3); for older ones Claude has to publish the changed levels.
- Without `wrong_word`, an item only changes or adds a meaning. Adding a meaning does not put a word into a puzzle. New puzzle levels come from Claude.

**challenge.json** (Pêşbazî / پێشبڕکێ): `id`, `question`, `answer` (one word, 2 to 10 letters), `category` (place, history, culture, nature, people, language, food, music), `level` (easy, medium, hard), `picture` (optional, a name like `phase_27_newroz`), `fact` (shown after solving), `info` (longer text, optional). New questions come after the built-in ones.

**proverbs.json** (proverb of the day): `proverb`, `clue`. Only real proverbs, written exactly.

**gulcin.json** (Gulçin / گوڵچن): `id`, `text` (`\n` = new line), `author`, `work` (book, optional), `category` (poem, modern, proverb, wisdom), `picture` (optional), `english` (optional: the saying in English, shown under the Kurdish for authors who did not write in Kurdish). Only texts that are free to publish: Kurdish folk proverbs, poets who died before 1956, sayings of people who died before 1956.

**learn.json** (Learn Kurdish): one item = one lesson.
- `id`, `title`, `title_english`, `icon` (music_note, palette, restaurant, celebration, place, map, star, lightbulb, pets, nature, ...)
- `unit`, `unit_title`, `unit_english`: lessons with the same `unit` are shown together under that heading.
- `cards`, each with a `type`:
  - `note`: `heading`, `kurdish`, `english`
  - `letter`: `kurdish` (the letter), `latin`, `english`, `example`, `example_english`
  - `table`: `heading`, `english`, `rows` (each row: `["Kurdish", "English", ""]`)
  - `sentence`: `kurdish`, `english`
- `practice`: words spelled on the letter wheel: `word`, `english`, optional `sentence` with `___` where the word goes.

**life_skills.json**: `id`, `icon` (lightbulb, psychology, favorite, ...), `colors` (two colours), then `sorani` and `kurmanji`, each with `title`, `tagline`, `why`, `tip1`, `tip2`, `tip3`, `source`.

**sections.json** (new buttons on the home screen): `id`, `template` (`quiz` or `cards`), `icon` (quiz, trophy, history, book, flower, star, lightbulb, nature, mountain, map, world, music, art, food, sport, health, child, family, animal, space, tech, math, language, chat, person, calendar, celebration, heart, school, puzzle), `color` (like `#C0392B`), `dialects`, `title` and `subtitle` per dialect, and `items` per dialect: questions in the challenge.json format (quiz), cards in the gulcin.json format (cards), or for **catalog** (a list like Pîşe, with category chips, search and a detail page): `id`, `category`, `title`, `subtitle`, `text`, `tips` (a list), `picture`, `icon`, `link`, `link_label`. Example: `kurdish_places`.

Four more templates need app 1.3.0 or newer (older apps leave the section out):

- **party** (phone on the forehead): one item = one subject: `{"id": "birds", "icon": "nature", "title": "Balinde", "words": ["Kew", "Bilbil", "Kevok"]}`. Best with 25 words or more. From the version after 1.4.0 an item can also have `"group"` (words, act, kurdish, read, say), `"how"` (describe, act, sound, dare, meaning, when, opposite, riddle, fact, whosays, quiz, finish, sentence, quick, explain) and words with a line to read aloud: `{"word": "Heştpê", "hint": "Sê dilên wê hene"}`. Older versions read only plain words, so keep plain words while many players still have them.
- **guess** (pick the answer): `prompt` (emojis or a question), `answer`, `options` (the wrong answers, three is best), optional `clue` (line above) and `fact` (shown after solving).
- **missing** (find the missing word): `text` (`\n` = new line), `word` (as it stands in the text, 3 to 10 letters), optional `author`, `clue`, `fact`.
- **words** (a small crossword; the phone lays it out by itself): `words` (3 to 8 words, each a single word), optional `clue`, `fact`.

## Picture names

Any place picture already in the app works: `phase_01_erbil_citadel`, `phase_03_hawraman`, `phase_08_lake_van`, `phase_09_ararat`, `phase_13_sulaymaniyah`, `phase_27_newroz`, ... (the full list is the "Picture" column in the Excel workbook). New pictures come from Claude.
