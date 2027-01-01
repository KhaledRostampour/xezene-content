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
| `minLevel` | no ads before this level (players who only use other sections: this many levels' worth of breaks) |
| `minGapLevels`, `maxGapLevels` | an ad comes after a random number of "levels" in this range, counted over **all sections** (see below) |
| `cooldownSeconds` | at least this long between two ads |
| `quietLevels` | after any card (ad, life skill or message) no other card for this many levels, in all games together (default 5, app 1.0.0+5 and later). A finished place also starts a short quiet time |
| `maxPerDay` | at most this many advertiser cards a day (default 8) |
| `maxPerSession` | at most this many each time the app is opened (default 4) |
| `sessionGraceSeconds` | no card in the first seconds after the app opens (default 90) |
| `stepWeights` | how much a break in each section counts, in quarter levels (below) |
| `closeButtonDelaySeconds` | seconds before the × appears: the advertiser's guaranteed view time |
| `showSample` | true = when no advertiser fits, show the "advertise here" card |
| `whatsappNumber`, `contactEmail` | buttons of the "advertise here" card |

## Ads in every section

The card only comes at a natural break, never in the middle of a puzzle, and one shared
counter fills from every section. Default `stepWeights` (4 = one crossword level):

| section | break | weight |
|---|---|---|
| `game` | crossword level finished | 4 |
| `wordsearch` | word search level finished | 4 |
| `learn` | leaving a finished lesson | 4 |
| `challenge` | a challenge question solved | 2 |
| `section` | a cloud section question solved, or a catalog item closed | 2 |
| `pishe` | a career page closed | 2 |
| `gulcin` | one Gulçin card swiped | 1 |

Example: `"stepWeights": {"gulcin": 2}` makes Gulçin readers see cards twice as often.
A popup from messages.json and an ad never come at the same break. Unity ads (below)
stay in the crossword and word search only.

## Unity Ads (the ad network)

The app also shows ads of Unity Ads, which pays by itself. They never add a break: they take
their turn in the breaks above, after `sponsorsPerNetworkAd` of your own advertiser cards.

| `sponsorsPerNetworkAd` | result |
|---|---|
| 2 (default) | two advertiser cards, then one Unity ad |
| 1 | one each |
| 0 | Unity takes every break it has an ad for |

Where Unity has no ad (offline, or a country it does not serve) your advertisers get the break.
The video for stars in the store does not count as a break; players start it themselves, at most
3 times a day. `"network_ads": false` in config.json stops all Unity ads. Google's own ads
(AdMob) are not possible: Google does not accept apps in Kurdish.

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
  "sections": ["learn", "gulcin"],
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
| `start`, `end` | first and last day it runs (YYYY-MM-DD, by the phone's date, also offline). Leave `end` out = no end. App 1.0.0+5 and later also delete the picture after the end |
| `fromLevel`, `toLevel` | only players on these levels |
| `maxShows` | at most this many times per player |
| `minGap`, `maxGap` | after this ad, the next ad comes this many levels later |
| `weight` | 2 = picked twice as often as others |
| `sections` | show only in these sections: game, wordsearch, learn, challenge, gulcin, pishe, section (all cloud sections) or section:ID; leave out = everywhere |
| `image` | `assets/images/ads/name.webp` (sent as an app picture, see below), `ads/name.webp` from the ads folder, or an https:// link. In app versions up to 5 a picture from `ads/` blinks during the countdown |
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

## Looking at the ads in a test build
`--dart-define=ADS_PREVIEW=true` shows a card after every second level from level 1, without waiting
times, caps or "no ads" purchases. Only for the Xezêne Test app: never build the Google Play file with it.
The real pace is the numbers at the top of ads.json.

## The "advertise here" card next to real advertisers
`showSample` only fills breaks where no advertiser fits. To keep the card in the rotation while
advertisers run, ads.json has it as a campaign of its own (`advertise_here`).

## Pictures that don't blink in app versions up to 5
Put the picture in `v1/assets/images/ads/` and add it to `"assets"` in `v1/manifest.json` (rev, sha256, bytes),
wait until that is live, then point `image` to `assets/images/ads/name.webp`. Ask Claude to do it.
The app repository keeps a copy in `assets/images/ads/`: `make_patch.py` removes pictures it doesn't find there.
