# VIDAA Sendspin

A Sendspin player for VIDAA TVs, running in the TV's browser and built on
[`sendspin/sendspin-js`](https://github.com/Sendspin/sendspin-js). A Music Assistant plugin serves
it, so there is nothing else to run.

The TV becomes a synchronized Music Assistant speaker with a full-screen Now Playing display. The
player connects to the Music Assistant that serves it, so there is nothing to configure — pair once
and it plays.

A standalone variant, a Docker container that finds Music Assistant via mDNS, is on the
[`docker-based`](https://github.com/meiser79/vidaa-sendspin/tree/docker-based) branch.

## Features

- **Now Playing screen**: large artwork, title, artist, album and year, with a live progress bar
- **Artwork colours**: accent colour and background glow are taken from the current cover; neutral
  graphite when there is no artwork
- **Auto-hiding controls**: shuffle, previous, play/pause, next, repeat and volume fade out after
  5 s without a key press; the next key press brings them back
- **Seeking** on the progress bar in 10 s steps
- **Track changes as one transition**: artwork and colours are loaded first, then the text rises
  while the artwork and background crossfade
- **Clean startup**: the screen stays dark until the first track is ready, then fades in
- **Burn-in protection**: after 2 minutes paused without input the screen dims and slowly drifts;
  any key restores it
- **No configuration**: connects to the Sendspin server of the Music Assistant serving it, with
  automatic reconnect
- **Pairing required** before playback (unpaired access is disabled)
- **Settings drawer** (gear icon, top right) for pairing, connection status and a debug log
- Remote-control navigation (D-pad, OK, Back) and play/pause/stop media keys where available
- Bundled Inter font, so the TV needs no internet access
- App icon and web app manifest (installable on phones and computers)

## Installation

`provider/vidaa_sendspin/` is a Music Assistant plugin provider with the built UI checked in under
`www/`. Copy it into Music Assistant's `providers/` folder, restart Music Assistant and add the
**VIDAA Sendspin** plugin under Settings → Plugins. It requires the Sendspin provider.

Then open the address shown in the plugin settings (`http://YOUR-MA-IP:8097/vidaa/`) on the VIDAA
TV and pair it (see [Pairing](#pairing)).

## Pairing

Pairing is needed once per TV. Press the gear icon (top right), then start pairing for this player in
Music Assistant. The PIN appears in the Settings drawer automatically — the drawer opens by itself when
a PIN arrives. If Music Assistant asks for a confirmation on the device, press **Allow pairing**.

Clearing the TV browser's data removes the pairing; pair again the same way.

## Updating

Copy the new `provider/vidaa_sendspin/` into Music Assistant and restart it.

Every build gets a build ID, which is added to the script URL so the TV never combines a new page
with an old cached script. The ID is shown at the top of the Settings debug log
(`VIDAA Sendspin UI ready, build …`) — check it first if the TV seems to run an older version.

## How it works

The plugin serves the UI on Music Assistant's plain-HTTP stream server (port `8097`), which TV
browsers reach without TLS, and provides two endpoints next to it:

| Endpoint | Purpose |
|---|---|
| `GET /vidaa/api/server` | The Sendspin server of this Music Assistant, with the name, port and path it announces over mDNS. The host is the address the TV used to open the page. |
| `GET /vidaa/api/art?url=…` | Re-serves artwork from the page's own address so the UI may read its pixels for the colours (artwork hosts usually don't allow that cross-origin). Only http(s) URLs that return an image are passed through. |

If `api/server` is unavailable, the UI shows "No server found" and retries.

## Remote control

| Key | Action |
|---|---|
| Any key while the controls are hidden | Show the controls again (the key itself is not acted on) |
| Arrow keys | Move between controls |
| OK | Activate the focused control |
| Left / Right on the progress bar | Seek 10 s back / forward; presses add up and the seek is sent when you pause, press OK or leave the bar |
| OK on the volume slider | Start adjusting: Left / Right change the volume; OK, Back, Up or Down stop |
| Up / Down on the debug log | Scroll the log |
| Back | Stop volume adjustment, close Settings, or — on the Now Playing screen — close the app |

Focus moves by on-screen position. While Settings is open, focus stays inside the drawer.

## Development

Requires Node.js 20.19 or newer.

```bash
npm install
npm run build        # builds the UI into provider/vidaa_sendspin/www/
```

Commit `www/` after a build, since Music Assistant installs the plugin without running npm.

```text
.
├── build.mjs        # bundles src/main.js, copies public/ and the Inter fonts, adds the build ID
├── package.json
├── provider/
│   └── vidaa_sendspin/
│       ├── __init__.py   # serves www/, api/server and api/art
│       ├── manifest.json, strings.json, translations/
│       └── www/          # built UI (checked in)
├── public/          # index.html, app icons, manifest
└── src/main.js      # UI logic, bundled to www/sendspin.js
```

## VIDAA notes

- The app is bundled as a single IIFE with an ES2017 target and needs no native ES module support.
  WebSocket, Web Audio and WebCrypto must still be provided by the TV's browser.
- Audio starts on launch. If a TV browser blocks that, any remote key press starts it.
- Remote keys are captured on `window` in the capture phase, because some VIDAA shells consume them
  earlier. Navigation keys are 37/38/39/40, OK is 13 and Back is 8.
- Focus uses plain `element.focus()` for compatibility with older VIDAA browser engines.
- Remote keys the app does not handle are written to the debug log, e.g.
  `Unhandled key key=ColorF0Red code=403`.

## License

Licensed under the [Apache License 2.0](LICENSE).
