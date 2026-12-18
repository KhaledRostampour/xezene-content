# config.json: global switches and texts

[Edit config.json](https://github.com/KhaledRostampour/xezene-content/edit/main/config.json)

The app downloads this small file every time it opens with internet (all app versions read the same file). When the phone cannot read the file (no internet, blocked), **every feature is on**; texts and links from the last copy stay. A typo in the file is ignored (the last good copy stays), and a missing or misspelled switch counts as **on**, so a mistake can never hide a section by accident.

Changes show on a phone the **next time the app is opened** after it downloaded them (about 5 minutes after you commit; backup mirrors up to 12 hours). To test right away: Settings → "new content", then close the app fully and open it again.

## features: `true` = shown, `false` = hidden for everyone

| switch | what it controls |
|---|---|
| `learn` | Learn Kurdish button on the home screen |
| `gulcin` | Gulçin poems and sayings button |
| `jobs` | Pîşe (jobs, careers, business ideas) button, its tour step, nudges and reminders |
| `challenge` | Challenge button |
| `proverb_of_the_day` | Daily proverb puzzle button |
| `daily_event` | Daily event button |
| `mystery_box` | Mystery gift boxes button |
| `new_sections` | Sections added from GitHub (extra/sections.json) |
| `journey` | Journey / map button in the bottom bar |
| `life_skills` | Life-skill cards between levels |
| `reminders` | Daily reminder notifications (false = none are sent, and the Settings switch is hidden) |
| `rate_popup` | The automatic "rate us" popup after level 12 |
| `suggest_meaning` | Edit / send a word meaning buttons in the word card |
| `google_ads` | Google AdMob ads: between levels and "watch a video for stars" |
| `sponsor_ads` | Advertiser cards between levels (ads.json) |
| `advertise_with_us` | "Advertise with us" link in Settings |
| `messages` | Messages to players from messages.json |

When both `google_ads` and `sponsor_ads` are false, the "no ads" button and the remove-ads purchase are hidden too (there is nothing to remove). Players who already bought it keep it.

Progress is never lost: a hidden section keeps the player's progress and comes back as it was when you switch it on again.

## about: the team on the About page

`developer` and `reviewer` each have `name`, `role`, `bio` (Sorani and Kurmanji) and `linkedin` (`""` = no button). `"show": false` hides that person. Add more people to `more` with the same fields.

## texts: replace the About page texts

`about_title`, `about` ("Why Xezêne?"), `privacy`, `terms`, `contact`. An empty `""` keeps the text built into the app. Use `\n` for a new line.

## links

`email` (contact e-mail; also where word-meaning suggestions are sent), `whatsapp`, `website`, `instagram` (shown under Contact), `privacy_url`, `terms_url` (added under the privacy policy and terms).

## Messages to players

Popups (news, notices, greetings) are in [messages.json](https://github.com/KhaledRostampour/xezene-content/edit/main/messages.json), see [MESSAGES.md](MESSAGES.md). `"messages": false` above stops them all at once.
