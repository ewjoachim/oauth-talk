import type { Beat } from "../engine/deck";
import type { ActorDef, LaneDef, Stage } from "../engine/stage";

const ACTORS: ActorDef[] = [
  { id: "browser", label: "Browser", sub: "Jean-Bob", x: 620, y: 330, width: 300, kind: "browser" },
  { id: "client", label: "Botify", sub: "client", x: 220, y: 640, width: 240, kind: "client" },
  { id: "as", label: "VisitStats", sub: "authorization server", x: 970, y: 640, width: 280 },
  { id: "api", label: "VisitStats API", sub: "resource server", x: 970, y: 900, width: 280 },
];

const LANES: LaneDef[] = [
  { id: "front-in", channel: "front", d: "M220 580 Q220 330 470 330" },
  {
    id: "front-out",
    channel: "front",
    d: "M770 330 Q970 330 970 580",
    label: { text: "front channel · through the browser", x: 620, y: 238 },
  },
  {
    id: "back",
    channel: "back",
    d: "M340 640 L830 640",
    arrow: true,
    label: { text: "back channel · direct", x: 585, y: 690 },
  },
  {
    id: "api",
    channel: "api",
    d: "M220 700 Q220 900 420 900 L830 900",
    arrow: true,
    label: { text: "API call", x: 625, y: 950 },
  },
];

const SECTION_2 = "2 · Core model";
const SECTION_3 = "3 · Grants";
const CALLBACK = "https://app.botify.example/callback";
const CODE = "SplxlOBeZQQYbYS6WxSbIA";

function actor(stage: Stage, id: string, instant: boolean) {
  const def = ACTORS.find((a) => a.id === id);
  if (!def) throw new Error(`unknown actor ${id}`);
  stage.actor(def, instant);
}

function lane(stage: Stage, id: string, instant: boolean) {
  const def = LANES.find((l) => l.id === id);
  if (!def) throw new Error(`unknown lane ${id}`);
  stage.lane(def, instant);
}

function note(stage: Stage, html: string, instant: boolean) {
  stage.note(html, { left: "96px", top: "990px", maxWidth: "1040px" }, instant);
}

export const authCodeBeats: Beat<Stage>[] = [
  {
    id: "2.1",
    section: SECTION_2,
    title: "Four roles",
    run(stage, instant) {
      for (const id of ["client", "as", "api", "browser"]) actor(stage, id, instant);
    },
  },
  {
    id: "2.5",
    section: SECTION_2,
    title: "Front channel vs back channel",
    run(stage, instant) {
      lane(stage, "front-in", instant);
      lane(stage, "front-out", instant);
      lane(stage, "back", instant);
      note(stage, "The client can always reach the AS. The AS can only answer through the browser.", instant);
    },
  },
  {
    id: "3.1",
    section: SECTION_3,
    title: "① Send Jean-Bob to /authorize",
    async run(stage, instant) {
      stage.clearCards();
      stage.inspect(
        {
          channel: "front",
          caption: "redirect",
          lines: [
            "HTTP/1.1 302 Found",
            "Location: https://visitstats.example/authorize",
            "  ?==response_type=code==",
            "  &client_id=botify",
            `  &redirect_uri=${CALLBACK}`,
            "  &scope=visits:read",
            "  &state=x7Kp2",
          ],
        },
        instant,
      );
      await stage.packet("302", "front", [{ lane: "front-in" }], instant);
      await stage.packet("GET /authorize", "front", [{ lane: "front-out" }], instant);
    },
  },
  {
    id: "3.2",
    section: SECTION_3,
    title: "② Jean-Bob logs in and consents",
    run(stage, instant) {
      stage.highlight("as", instant);
      stage.card(
        '<div style="font-size:22px;color:var(--muted)">visitstats.example</div>' +
          "<div><strong>Botify</strong> wants to read your visits</div>" +
          '<div style="margin-top:12px;font-size:22px;color:var(--back)">[ Allow ]</div>',
        {
          left: "620px",
          top: "410px",
          transform: "translateX(-50%)",
          background: "var(--surface-2)",
          border: "2px solid var(--accent)",
          borderRadius: "16px",
          padding: "16px 24px",
          fontSize: "26px",
          width: "340px",
        },
        instant,
      );
      note(stage, "Jean-Bob types his password on VisitStats' page. Botify never sees it.", instant);
    },
  },
  {
    id: "3.3",
    section: SECTION_3,
    title: "③ A code comes back through the browser",
    async run(stage, instant) {
      stage.clearCards();
      stage.inspect(
        {
          channel: "front",
          caption: "redirect",
          lines: ["HTTP/1.1 302 Found", `Location: ${CALLBACK}`, `  ?==code=${CODE}==`, "  &state=x7Kp2"],
        },
        instant,
      );
      await stage.packet("302 ?code=…", "front", [{ lane: "front-out", reverse: true }], instant);
      await stage.packet("GET /callback?code=…", "front", [{ lane: "front-in", reverse: true }], instant);
      note(stage, "A code, not a token: short-lived, single use, useless on its own.", instant);
    },
  },
  {
    id: "3.4",
    section: SECTION_3,
    title: "④ Code → token, on the back channel",
    async run(stage, instant) {
      stage.clearCards();
      stage.inspect(
        {
          channel: "back",
          caption: "server to server",
          lines: [
            "POST /token",
            "==Authorization: Basic Ym90aWZ5OnMzY3IzdDQy==",
            "",
            "==grant_type=authorization_code==",
            `&code=${CODE}`,
            `&redirect_uri=${CALLBACK}`,
            "",
            "~~→ 200 OK~~",
            "{",
            '  ==\"access_token\": \"eyJhbGciOi…\"==,',
            '  "token_type": "Bearer",',
            '  "expires_in": 3600,',
            '  "refresh_token": "8xLOxBtZp8",',
            '  "scope": "visits:read"',
            "}",
          ],
        },
        instant,
      );
      await stage.packet("POST /token", "back", [{ lane: "back" }], instant);
      await stage.packet("200 { access_token }", "back", [{ lane: "back", reverse: true }], instant);
      note(stage, "The client authenticates itself. The token never touches the browser.", instant);
    },
  },
  {
    id: "3.5",
    section: SECTION_3,
    title: "⑤ Calling the API",
    async run(stage, instant) {
      stage.clearCards();
      lane(stage, "api", instant);
      stage.inspect(
        {
          channel: "api",
          caption: "bearer token",
          lines: [
            "GET /v1/visits?site=acme.com",
            "Host: api.visitstats.example",
            "==Authorization: Bearer eyJhbGciOi…==",
            "",
            "~~→ 200 OK~~",
            '{ "visits": 48213, … }',
          ],
        },
        instant,
      );
      await stage.packet("GET /v1/visits", "api", [{ lane: "api" }], instant);
      await stage.packet("200", "api", [{ lane: "api", reverse: true }], instant);
      note(stage, "The front channel carried a code. The back channel carried the token.", instant);
    },
  },
];
