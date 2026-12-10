# ✦ Smart Shuffle for YouTube Music

Spotify-style **Smart Shuffle** for [YouTube Music](https://music.youtube.com) on the web.
Click the shuffle button twice and songs you'll probably like get mixed into your queue,
each one marked with a sparkle so you can tell them apart.

<p align="center"><img src="icons/icon128.png" width="96" alt="Smart Shuffle icon"></p>

## How it works

The shuffle button in the player bar now has three states, just like Spotify:

| Click | State | What happens |
|------:|-------|--------------|
| 1st | **Shuffle** (white dot) | Normal YouTube Music shuffle |
| 2nd | **Smart Shuffle** (purple ✦) | A recommended song is added after every 3 of your songs (you can change this) |
| 3rd | **Off** | Shuffle turns off and the upcoming suggestions are removed |

- Recommended songs have a **purple bar and a ✦ sparkle** in the queue.
- **Don't like a suggestion?** Hover the sparkle and click the ✕. The song leaves the queue and won't be suggested again.
- As you listen, Smart Shuffle keeps topping up the next ~25 songs, so it never runs dry.

### Where do the recommendations come from?

Smart Shuffle asks YouTube Music for the *radio* of the song that's playing plus a few random songs
from your queue. When you're signed in, those radios come from your own YouTube Music account,
so the suggestions follow your taste. Songs already in your queue, and songs you removed, are skipped.

## Install

| Browser | Where to get it |
|---------|-----------------|
| Firefox | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/smart-shuffle-youtube-music/) (in review) |
| Microsoft Edge | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mjdfknflbjabmcbdnpnbohokmeplombp) (in review) |
| Chrome, Brave, Opera, Vivaldi | Install by hand from the [latest release](../../releases/latest) (steps below) |

The store links start working once each store has approved the add-on.

### Chrome, Edge, Brave, Opera, Vivaldi (by hand)

1. [Download the latest release](../../releases/latest) (`smart-shuffle-ytm-vX.Y.Z.zip`) and unzip it,
   or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder (the one with `manifest.json` in it).
5. Open or refresh [music.youtube.com](https://music.youtube.com) and click shuffle twice.

### Firefox (140 or newer)

**Easiest:** install it from Firefox Add-ons:
<https://addons.mozilla.org/firefox/addon/smart-shuffle-youtube-music/>
(the first version is in review, so the page may not be live yet).

Or load it by hand:

1. Download and unzip the release.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and pick `manifest.json`.

Firefox removes temporary add-ons when it restarts. For a permanent install, the add-on has to be signed through
[addons.mozilla.org](https://addons.mozilla.org/developers/).

## Settings

Click the extension's icon in your browser toolbar to:

- turn Smart Shuffle on or off (when off, the shuffle button works like normal),
- choose how often a recommendation is added (after every 1–10 songs),
- show or hide the small pop-up messages.

## Privacy

- No servers of its own, no tracking, no analytics.
- It only runs on `music.youtube.com` and only talks to YouTube Music itself, through the page's own signed-in connection.
- Settings are stored with your browser's extension storage. The list of songs you removed stays in your browser's local storage for `music.youtube.com`.
- Full details: [Privacy Policy](PRIVACY.md).

## How it's built

| File | What it does |
|------|--------------|
| `src/smart-shuffle.js` | Runs inside the YouTube Music page. Handles the shuffle button, fetches recommendations and adds them to the queue |
| `src/smart-shuffle.css` | The button states, queue markers and pop-up message |
| `src/bridge.js` | Passes your settings from extension storage to the page |
| `popup/` | The settings window |

YouTube Music has no public API for its queue, so this extension uses the web app's internal queue store and API
(`/next` and `/music/get_queue`). If YouTube Music changes those, the extension may need an update.
Please [open an issue](../../issues) if something breaks.

## Contributing

Pull requests are welcome. To try a change, edit the files, then click the reload ↻ icon on the extension in
`chrome://extensions` and refresh YouTube Music.

## Disclaimer

This is an unofficial fan project. It is not made by, affiliated with or endorsed by YouTube, Google or Spotify.
"Smart Shuffle" describes the feature; all trademarks belong to their owners.

## License

[MIT](LICENSE)
