# config.json: global switches and texts

[Edit config.json](https://github.com/KhaledRostampour/xezene-content/edit/main/config.json)

The app downloads this small file every time it opens with internet (all app versions read the same file). When the phone cannot read the file (no internet, blocked), **every feature is on**; texts and links from the last copy stay. A typo in the file is ignored (the last good copy stays), and a missing or misspelled switch counts as **on**, so a mistake can never hide a section by accident.

Changes show on a phone the **next time the app is opened** after it downloaded them (about 5 minutes after you commit; backup mirrors up to 12 hours). To test right away: Settings → "new content", then close the app fully and open it again.

## features: `true` = shown, `false` = hidden for everyone

| switch | what it controls |
|---|---|
| `word_search` | Word search game button |
| `learn` | Learn Kurdish button on the home screen |
| `gulcin` | Gulçin poems and sayings button |
| `jobs` | Pîşe (jobs, careers, business ideas) button, its tour step, nudges and reminders |
| `challenge` | Challenge button |
| `proverb_of_the_day` | Daily proverb puzzle button |
| `daily_event` | Daily event button |
| `mystery_box` | Mystery gift boxes button |
| `new_sections` | All sections added from GitHub (extra/sections.json) |
| `section:ID` | One section added from GitHub, by its `id` in extra/sections.json, for example `"section:kurdish_cities": false` (since 1.5.1) |
| `emoji_puzzles` | Picture puzzles in the crossword and the word search (since 1.4.0) |
| `kurdish_sounds` | Names of sounds in the crossword, the word search and the challenge (since 1.7.0) |
| `doors` | Cards and help buttons that lead from the games to jobs, Gulçin and Learn (since 1.1.0) |
| `gift_codes` | Gift code row in Settings and the gift card in the store (since 1.0.0, build 7) |
| `store` | The store, everywhere (since 1.5.1) |
| `journey` | Journey / map button in the bottom bar |
| `life_skills` | Life-skill cards between levels |
| `reminders` | Daily reminder notifications (false = none are sent, and the Settings switch is hidden) |
| `rate_popup` | The automatic "rate us" popup after level 12 |
| `suggest_meaning` | Edit / send a word meaning buttons in the word card |
| `network_ads` | Unity Ads: between levels and "watch a video for stars" (from the first version with Unity Ads; replaces `google_ads`, which only older versions read) |
| `sponsor_ads` | Advertiser cards between levels (ads.json) |
| `advertise_with_us` | "Advertise with us" link in Settings |
| `messages` | Messages to players from messages.json |
| `share_links` | The app's link under every shared text (since 1.2.0) |
| `friends` | With friends as a whole: `false` hides every game below at once (since 1.5.1) |
| `hidden_word` | "Hidden word" in With friends (since 1.2.0) |
| `beat_my_time` | "Faster than me?" in With friends and on the finish cards of both games (since 1.2.0) |
| `city_card` | "My city card" in With friends (since 1.2.0) |
| `names_crossword` | "Crossword of names" in With friends (since 1.3.0) |
| `locked_poem` | "Locked poem" in With friends (since 1.3.0) |
| `emoji_proverb` | "Proverb in emojis" in With friends (since 1.3.0) |
| `group_race` | "Family race" in With friends (since 1.3.0) |
| `party_game` | "Phone on the forehead" in With friends (since 1.3.0) |
| `word_ladder` | "Change the word" for two players in With friends (since 1.5.0) |
| `secret_word` | "What is my word?" for two phones in With friends (since 1.5.1) |

When both `network_ads` and `sponsor_ads` are false, the "no ads" button and the remove-ads purchase are hidden too (there is nothing to remove). Players who already bought it keep it.

When all of the With friends switches (`hidden_word` to `secret_word`) are false, or `friends` is, the With friends button on the home screen is hidden. Puzzles that were already sent still open.

The page of today is hidden when `proverb_of_the_day`, `daily_event` and `mystery_box` are all false. Only the crossword has no switch: the app starts from it. A switch works only in app versions that know it (see "since"); older ones ignore it.

Progress is never lost: a hidden section keeps the player's progress and comes back as it was when you switch it on again.

## about: the team on the About page

`developer` and `reviewer` each have `name`, `role`, `bio` (Sorani and Kurmanji) and `linkedin` (`""` = no button). `"show": false` hides that person. Add more people to `more` with the same fields.

## texts: replace the About page texts

`about_title`, `about` ("Why Xezêne?"), `privacy`, `terms`, `contact`. An empty `""` keeps the text built into the app. Use `\n` for a new line.

## links

`email` (contact e-mail; also where word-meaning suggestions are sent), `whatsapp`, `website`, `instagram` (shown under Contact), `privacy_url`, `terms_url` (added under the privacy policy and terms).

`share_link` replaces the link in shared texts (built in: the page `p/get/`, which opens the app when it is installed and otherwise leads to Google Play), `puzzle_page` the address of the browser puzzle page (it must end with `/`). `""` keeps the ones built into the app.

## The browser puzzle page

[docs/p/](docs/p) is the page behind the links that players send: https://khaledrostampour.github.io/xezene-content/p/. It is a plain page without a server; the puzzle is inside the link. Its word search levels and proverbs are made from the app by `tools/play/build.py`; run it again after the levels, the proverbs or the corrections in `v1/` change, then `node tools/play/check.js`.

## Messages to players

Popups (news, notices, greetings) are in [messages.json](https://github.com/KhaledRostampour/xezene-content/edit/main/messages.json), see [MESSAGES.md](MESSAGES.md). `"messages": false` above stops them all at once.
