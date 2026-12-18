# messages.json: messages to players

[Edit messages.json](https://github.com/KhaledRostampour/xezene-content/edit/main/messages.json)

Each `{ ... }` in `"messages"` is one popup: a coloured card with a big icon (or a picture), a title, a text and up to 3 buttons. Players pick it up the next time they open the app with internet (about 5 minutes after you commit). Copy an example, change it, set `"enabled": true`, Commit.

## Fields

| field | meaning | default |
|---|---|---|
| `id` | a short name. Each player's count is kept per id: **a new id = a new message for everyone** | required |
| `enabled` | `false` = not shown | `true` |
| `where` | where it shows, one or a list: `"app"` (when the app opens: the global one), `"game"` (crossword levels), `"learn"`, `"challenge"`, `"gulcin"`, `"proverb"` (proverb of the day), `"journey"`, `"store"`, `"section:ID"` (a section from extra/sections.json, e.g. `"section:kurdish_cities"`) | `"app"` |
| `after_seconds` | seconds after the player opens that place | `2` |
| `after_steps` | instead of seconds: after this many steps there in one visit (game: levels, learn: lessons, challenge: questions, gulcin: cards) | `0` (= use seconds) |
| `times` | how many times one player sees it in total (`0` = no limit) | `1` |
| `every_days` | at least this many days between two showings to one player | `1` |
| `start`, `end` | dates like `"2027-03-18"`; `end` counts the whole day | always |
| `dialects` | `["sorani"]`, `["kurmanji"]` or both | both |
| `from_level`, `to_level` | only players whose crossword level is in this range | all |
| `priority` | when two messages fit the same moment, the higher one shows | `0` |
| `icon` | campaign, news, gift, info, warning, update, new, bell, thanks, video, instagram, whatsapp, celebration, star, trophy, book, school, music, map, heart, ... | campaign |
| `color` | header colour, like `"#7B4FD6"` | purple |
| `picture` | instead of the icon: a place picture (`"phase_27_newroz"`), a picture you upload to the `messages/` folder here (`"messages/eid.webp"`, wide 16:9, new file name for each new picture) or a full `https://` link | none |
| `title`, `body` | `{"sorani": "...", "kurmanji": "..."}`; `\n` = new line | |
| `buttons` | up to 3: `{"label": {...}, "url": "https://..."}` opens a link, `{"label": {...}, "whatsapp": "+964..."}` opens WhatsApp, a button with only a label just closes. No buttons = one "OK" button | OK |

Rules the app follows: at most one "app" message per app start; one message at a time; the player can always close it with ✕. `"messages": false` in config.json stops all messages.

## Examples in the file

- `test-news-1`: on app open after 3 seconds, once.
- `test-game-1`: after 2 crossword levels, with the Newroz picture and two buttons.
- `example-learn` (off): when Learn opens.
- `example-dates` (off): Newroz week, levels 10+, up to 3 times, once a day, with a WhatsApp button.
