# Publishing to the Chrome Web Store

Everything to copy and paste into the Chrome Web Store dashboard is below.

## Files you need

| What | Where |
|------|-------|
| Upload zip | `smart-shuffle-ytm-v1.0.3.zip` from the [latest release](https://github.com/chrisswitek/ytm-smart-shuffle/releases/latest) |
| Store icon (128×128) | [`icons/icon128.png`](../icons/icon128.png) |
| Small promo tile (440×280) | [`store/promo-tile-440x280.png`](promo-tile-440x280.png) |
| Screenshots (1280×800) | [`store/screenshot-1-1280x800.png`](screenshot-1-1280x800.png), [`2`](screenshot-2-1280x800.png), [`3`](screenshot-3-1280x800.png) |
| Privacy policy URL | `https://github.com/chrisswitek/ytm-smart-shuffle/blob/main/PRIVACY.md` |

## Store listing tab

**Description** (copy everything between the lines):

---
Smart Shuffle brings a "smart shuffle" mode to YouTube Music on the web.

Click the shuffle button twice and songs you'll probably like get mixed into your queue. Each one is marked with a purple ✦ sparkle so you can tell them apart.

HOW IT WORKS
• 1st click: normal shuffle
• 2nd click: Smart Shuffle. A recommended song is added after every 3 of your songs
• 3rd click: shuffle off, suggestions removed

FEATURES
• Recommendations come from YouTube Music itself, based on the songs in your queue (personal to you when you're signed in)
• Recommended songs are clearly marked in the queue
• Don't like one? Hover the sparkle and click ✕. It's removed and won't be suggested again
• Keeps topping up as you listen, so it never runs dry
• Choose how often suggestions are added (after every 1 to 10 songs)

PRIVACY
No tracking, no analytics, no servers of its own. It only runs on music.youtube.com.

Open source: https://github.com/chrisswitek/ytm-smart-shuffle

This is an unofficial extension. It is not made by, affiliated with or endorsed by YouTube or Google.

---

**Category:** Entertainment (or the closest music/entertainment category offered)
**Language:** English

## Privacy tab

**Single purpose description:**

> Adds a Smart Shuffle mode to YouTube Music's shuffle button that mixes recommended songs into the user's play queue.

**Permission justifications:**

| Permission | Justification |
|------------|---------------|
| `storage` | Saves the user's Smart Shuffle settings (on/off, how often to add a recommendation, pop-up messages). |
| Host permission `https://music.youtube.com/*` | The extension only works on YouTube Music. It needs to run there to change the shuffle button, add recommended songs to the queue and mark them. |

**Are you using remote code?** No, I am not using remote code.

**Data usage:** tick **none** of the data types. The extension does not collect or transmit user data.
Then tick all three certifications (no selling data, no unrelated use, no creditworthiness use).

**Privacy policy URL:** `https://github.com/chrisswitek/ytm-smart-shuffle/blob/main/PRIVACY.md`

## Distribution tab

- **Payments:** Free
- **Visibility:** Public
- **Regions:** All regions
