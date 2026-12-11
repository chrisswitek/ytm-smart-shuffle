<p align="center"><img src="icons/icon128.png" width="96" alt="Smart Shuffle icon"></p>

<h1 align="center">Smart Shuffle for YouTube Music</h1>

<p align="center">
  Click shuffle twice and songs you'll probably like get mixed into your queue.<br>
  A free, open-source browser extension for <a href="https://music.youtube.com">music.youtube.com</a>.
</p>

<p align="center">
  <a href="https://microsoftedge.microsoft.com/addons/detail/mjdfknflbjabmcbdnpnbohokmeplombp">Edge Add-ons</a> ·
  <a href="https://addons.mozilla.org/firefox/addon/smart-shuffle-youtube-music/">Firefox Add-ons</a> ·
  <a href="../../releases/latest">Download</a>
</p>

<p align="center"><img src="store/screenshot-1-1280x800.png" width="720" alt="The shuffle button's three states: shuffle, Smart Shuffle and off"></p>

## What it does

YouTube Music's shuffle button gets a third state:

| Click | State | What happens |
|------:|-------|--------------|
| 1st | **Shuffle** (white dot) | Normal shuffle, same as always |
| 2nd | **Smart Shuffle** (purple ✦) | A recommended song is added after every few of your songs |
| 3rd | **Off** | Shuffle turns off and the upcoming suggestions are removed |

- **Easy to spot.** Suggested songs have a purple bar and a ✦ sparkle in the queue.
- **Easy to skip.** Hover the sparkle and click ✕ to remove a song. It won't be suggested again.
- **Never runs dry.** Smart Shuffle keeps topping up the next ~25 songs while you listen.
- **Made for you.** Suggestions come from YouTube Music's own recommendations for the songs in your queue,
  so when you're signed in they follow your taste. Songs already in your queue are never added twice.

<p align="center"><img src="store/screenshot-2-1280x800.png" width="720" alt="A queue with suggested songs marked by a purple sparkle"></p>

## Install

| Browser | Get it |
|---------|--------|
| **Microsoft Edge** | [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mjdfknflbjabmcbdnpnbohokmeplombp) |
| **Firefox** (140+) | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/smart-shuffle-youtube-music/) |
| **Chrome, Brave, Opera, Vivaldi** | Chrome Web Store listing coming soon. Until then, install it from the [latest release](../../releases/latest) as shown below |

<details>
<summary><b>Install from the release zip (Chrome, Brave, Opera, Vivaldi)</b></summary>

1. Download `smart-shuffle-ytm-vX.Y.Z.zip` from the [latest release](../../releases/latest) and unzip it.
2. Go to `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
4. Open [music.youtube.com](https://music.youtube.com) and click shuffle twice.

</details>

## Settings

Click the Smart Shuffle icon in your browser toolbar to:

- turn Smart Shuffle on or off (when it's off, the shuffle button works like normal),
- choose how often a suggestion is added (after every 1 to 10 songs),
- show or hide the small pop-up messages.

<p align="center"><img src="store/screenshot-3-1280x800.png" width="720" alt="The settings window"></p>

## Privacy

Smart Shuffle has no servers, no tracking and no analytics. It only runs on `music.youtube.com` and only talks to
YouTube Music itself. Your settings stay in your browser. Read the full [privacy policy](PRIVACY.md).

## Something not working?

YouTube Music has no public API for its queue, so Smart Shuffle uses the same internal parts the web player does.
When YouTube Music changes, the extension may need an update. Please [open an issue](../../issues) and say what
happened.

## For developers

| File | What it does |
|------|--------------|
| `src/smart-shuffle.js` | Runs in the YouTube Music page: the shuffle button, fetching suggestions and adding them to the queue |
| `src/smart-shuffle.css` | Button states, queue markers and pop-up messages |
| `src/bridge.js` | Passes settings from extension storage to the page |
| `popup/` | The settings window |

Load the folder with **Load unpacked** in `chrome://extensions`, make a change, click the reload ↻ icon on the
extension and refresh YouTube Music. Pull requests are welcome.

## Disclaimer

This is an unofficial fan project. It is not made by, affiliated with or endorsed by YouTube, Google or Spotify.
All trademarks belong to their owners.

## License

[MIT](LICENSE)
