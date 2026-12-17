# Xezêne cloud content: what to edit where

Phones read this branch about 5 minutes after you save (backups up to 12 hours).
To test on your phone: open the app, Settings → "new content" (or open it, wait 10 s, close it fully, open it again).

| What | Where | How |
|---|---|---|
| **Advertisers** and ad timing | [ads.json](https://github.com/KhaledRostampour/xezene-content/edit/main/ads.json) + pictures in [ads/](https://github.com/KhaledRostampour/xezene-content/tree/main/ads) | edit by hand, see [ADS.md](ADS.md) |
| **New app version** popup | [app.json](https://github.com/KhaledRostampour/xezene-content/edit/main/app.json) | edit by hand: `latest`, `minimum` |
| Words, meanings, levels, places + pictures, Learn, Challenge, proverbs, Gulçin, life skills, new sections | `v1/` folder | **do not edit by hand**: send the Excel file to Claude, who generates these change files |
