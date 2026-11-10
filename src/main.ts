import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "./styles.css";

import { gsap } from "gsap";
import { authCodeBeats } from "./beats/authCode";
import { authCodeSceneBeats, type SceneCtx } from "./beats/authCodeScene";
import { Deck } from "./engine/deck";
import { Stage } from "./engine/stage";
import { World } from "./scene/world";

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

const chapter = document.createElement("div");
chapter.className = "chapter";

const finishAnimations = () => gsap.globalTimeline.clear();

if (new URLSearchParams(location.search).has("slides")) {
  let stage: Stage;
  new Deck(
    authCodeBeats,
    () => (stage = new Stage(stageRoot)),
    (beat, index, total) => {
      stage.header(beat.section, beat.title);
      progress.style.width = `${((index + 1) / total) * 100}%`;
      beatId.textContent = beat.id;
    },
    finishAnimations,
  ).start();
} else {
  canvas.append(chapter);
  new Deck<SceneCtx>(
    authCodeSceneBeats,
    () => ({ world: new World(stageRoot) }),
    (beat, index, total) => {
      chapter.textContent = beat.section;
      progress.style.width = `${((index + 1) / total) * 100}%`;
      beatId.textContent = beat.id;
    },
    finishAnimations,
  ).start();
}
