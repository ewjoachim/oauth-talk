import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "./styles.css";

import { gsap } from "gsap";
import { authCodeBeats } from "./beats/authCode";
import { Deck } from "./engine/deck";
import { Stage } from "./engine/stage";

const canvas = document.getElementById("canvas");
if (!canvas) throw new Error("missing #canvas");

function fit() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  canvas!.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener("resize", fit);
fit();

const stageRoot = document.createElement("div");
const progress = document.createElement("div");
progress.className = "progress";
const beatId = document.createElement("div");
beatId.className = "notes";
canvas.append(stageRoot, progress, beatId);

let stage: Stage;

new Deck(
  authCodeBeats,
  () => (stage = new Stage(stageRoot)),
  (beat, index, total) => {
    stage.header(beat.section, beat.title);
    progress.style.width = `${((index + 1) / total) * 100}%`;
    beatId.textContent = beat.id;
  },
  () => gsap.globalTimeline.clear(),
).start();
