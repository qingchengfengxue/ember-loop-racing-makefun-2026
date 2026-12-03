import { buildTrack } from "./track.js";
import { createRace, updateRace } from "./race.js";
import { drawScene } from "./render.js";
import { renderOverlay } from "./ui.js";
import { WIDTH } from "./config.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const track = buildTrack();
const shot = new URLSearchParams(location.search).get("shot");
let race = createRace(track, shot);

const keys = new Set();
let mouseX = WIDTH / 2;
let last = performance.now();
let overlayKey = "";

window.addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
});
document.getElementById("overlay").addEventListener("click", (e) => {
  if (e.target.id === "start-button") {
    race.state.shot = null;
    race.state.countdown = 4;
    race.state.running = true;
  }
  if (e.target.id === "again-button") {
    race = createRace(track, null);
    race.state.countdown = 4;
    race.state.running = true;
  }
});

function input() {
  const down = (k) => keys.has(k);
  const keySteer = (down("a") || down("arrowleft") ? -1 : 0) + (down("d") || down("arrowright") ? 1 : 0);
  const mouseSteer = Math.max(-1, Math.min(1, (mouseX - WIDTH / 2) / (WIDTH / 2)));
  return {
    throttle: down("w") || down("arrowup") ? 1 : 0,
    brake: down("s") || down("arrowdown") ? 1 : 0,
    steer: keySteer || mouseSteer,
  };
}

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  updateRace(track, race.cars, race.state, input(), dt, race.particles);
  drawScene(ctx, track, race.cars, race.state, race.particles);

  const nextKey = `${race.state.shot}|${race.state.countdown > 0}|${race.state.finished}`;
  if (nextKey !== overlayKey) {
    overlayKey = nextKey;
    renderOverlay(document.getElementById("app"), race.state);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
