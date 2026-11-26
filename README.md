# OAuth talk

Slidev deck for a 45-minute talk on OAuth, from the password anti-pattern to MCP.

```sh
npm install
npm run dev
```

The slides are served at http://localhost:3030/ and the presenter view at
http://localhost:3030/presenter.

## Presenting over Zoom on a single screen

When the slides window is in native fullscreen (its own macOS Space) and you switch to the
presenter view, macOS reports the slides window as hidden and the browser stops repainting it.
Zoom then shares a frozen frame.

Open the slides in a separate Chrome instance that keeps repainting hidden windows:

```sh
open -na "Google Chrome" --args \
  --user-data-dir="$HOME/.chrome-slides" \
  --disable-backgrounding-occluded-windows \
  --disable-renderer-backgrounding \
  --disable-background-timer-throttling \
  http://localhost:3030/
```

`--user-data-dir` forces a new instance; without it, an already running Chrome receives the URL
and ignores the flags.

Put that window in fullscreen and share it in Zoom, then present from
http://localhost:3030/presenter in any browser: the dev server keeps every window on the same
slide.

With a second display, none of this is needed: slides fullscreen on the external display,
presenter view on the laptop.
