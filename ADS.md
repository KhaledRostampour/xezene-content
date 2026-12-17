# Advertisers (ads.json)

Edit **ads.json** in the public repository xezene-content on GitHub:
https://github.com/KhaledRostampour/xezene-content/edit/main/ads.json
Upload pictures to the **ads/** folder of the same repository
(https://github.com/KhaledRostampour/xezene-content/upload/main/ads). Portrait, about
720x1280, WebP or JPG, under ~150 KB. **Give a changed picture a new name** (shop_2.webp):
phones download each name once and keep it.

Phones read ads.json at their next start (about 5 minutes after you save; the backup mirrors
can take up to 12 hours). Settings, "new content", checks right away.

## Timing (top of the file)

| field | meaning |
|---|---|
| `enabled` | false = no ads at all |
| `minLevel` | no ads before this level |
| `minGapLevels`, `maxGapLevels` | an ad comes after a random number of finished levels in this range |
| `cooldownSeconds` | at least this long between two ads |
| `closeButtonDelaySeconds` | seconds before the × appears |
| `showSample` | true = when no advertiser fits, show the "advertise here" card |
| `whatsappNumber`, `contactEmail` | buttons of the "advertise here" card |

## One advertiser (inside `"campaigns": [ ... ]`, separated by commas)

```json
{
  "id": "bazar_dec26",
  "active": true,
  "dialects": ["kurmanji"],
  "dialectWeight": {"kurmanji": 3, "sorani": 1},
  "start": "2026-12-20", "end": "2027-01-31",
  "fromLevel": 1, "toLevel": 100,
  "maxShows": 3,
  "minGap": 5, "maxGap": 15,
  "weight": 1,
  "image": "ads/bazar.webp",
  "title": {"sorani": "...", "kurmanji": "..."},
  "body":  {"sorani": "...", "kurmanji": "..."},
  "code": "XEZENE10",
  "buttons": [
    {"type": "whatsapp", "value": "+9647501234567", "label": {"sorani": "نامە بنێرە", "kurmanji": "Peyam bişîne"}},
    {"type": "url", "value": "https://bazar.example", "label": {"sorani": "ماڵپەڕ", "kurmanji": "Malper"}}
  ]
}
```

| field | meaning |
|---|---|
| `id` | short unique name, never reused (used for counting and tracking) |
| `active` | false = paused |
| `dialects` | only these players (`sorani`, `kurmanji`); leave out for both |
| `dialectWeight` | both, but more often for one: `{"kurmanji": 3, "sorani": 1}`; 0 = never |
| `start`, `end` | dates it runs (YYYY-MM-DD) |
| `fromLevel`, `toLevel` | only players on these levels |
| `maxShows` | at most this many times per player |
| `minGap`, `maxGap` | after this ad, the next ad comes this many levels later |
| `weight` | 2 = picked twice as often as others |
| `image` | `ads/name.webp` from the ads folder, or an https:// link |
| `code` | optional promo code shown on the card (tap copies it) |
| `buttons` | first one is green. `type`: `url`, `whatsapp`, `phone`, `email`; `value`: link, number or address; optional `message` (WhatsApp text / email subject) |

## How advertisers are shared
When an ad break is due, the app takes every advertiser that fits this player (active, dates,
dialect, level range, not over maxShows), never repeats the one shown last time when another
fits, and picks at random, favouring the ones this player has seen least. With 10 advertisers
everyone gets a fair share.

## How advertisers know players came from Xezêne (no server needed)
- **Website buttons** get `utm_source=xezene&utm_campaign=<id>` added automatically. The advertiser
  sees these visits in their own Google Analytics / shop statistics.
- **WhatsApp buttons** open the chat with a ready message: "Hi, I saw your ad in the Xezêne app"
  (or your own `message`). Email buttons put it in the subject.
- **Promo code**: customers say or type the code, so the advertiser can count them.
- **Click counts**: use a short link with click statistics (for example a free Bitly link, or
  the advertiser's own tracking link) as the button value.
- Exact "how many people saw it" needs a small counter server; ask Claude if you want one later
  (a free Cloudflare Worker is enough).
