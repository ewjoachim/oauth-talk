# OAuth talk

Slidev deck for a 45-minute talk on OAuth, from the password anti-pattern to clients that were never introduced.

```sh
npm install
npm run dev
```

The slides are served at http://localhost:3030/ and the presenter view at
http://localhost:3030/presenter.

## Presenting over Zoom on a single screen

Don't share a separate slides window. macOS stops redrawing a window that is hidden behind
another one or sits in a fullscreen Space, and Zoom then shows a frozen frame. Browser flags
don't help.

Instead, open the presenter view and share only the current-slide pane, with Zoom's
Share screen ▸ Advanced ▸ Portion of screen, framed around that pane. It's the window you're
looking at, so it always redraws.

With a second display, the usual setup works too: slides fullscreen on the external display,
presenter view on the laptop.
