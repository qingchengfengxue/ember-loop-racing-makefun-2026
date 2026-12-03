import { CONTROLS, LAPS } from "./config.js";

export function renderOverlay(root, state) {
  const overlay = document.getElementById("overlay");
  if (!state.shot && state.countdown <= 0 && !state.finished) {
    overlay.innerHTML = "";
    return;
  }
  if (state.shot === "start") {
    overlay.innerHTML = `
      <div class="sheet intro">
        <div class="eyebrow">ORIGINAL MICRO RACER</div>
        <h1>EMBER LOOP</h1>
        <p>Three laps. Four drivers. One narrow night circuit with two hairpins and a fast sweep.</p>
        <div class="rules">
          <div><b>Brake early</b><span>Hairpins punish late braking; grip is speed, not magic.</span></div>
          <div><b>Find the line</b><span>Stay inside the curbs. Scrapes bleed speed, clean exits fly.</span></div>
          <div><b>Finish ahead</b><span>The checkered line ends every lap and decides the race.</span></div>
        </div>
        <div class="controls">${CONTROLS}</div>
        <button id="start-button" type="button">Start race</button>
      </div>`;
    return;
  }
  if (state.finished || state.shot === "finish") {
    const r = state.result || { position: 1, time: 134.36 };
    overlay.innerHTML = `
      <div class="sheet finish">
        <div class="eyebrow">CHECKERED FLAG</div>
        <h1>RACE COMPLETE</h1>
        <div class="result">${r.position}<small>${r.position === 1 ? "ST" : r.position === 2 ? "ND" : r.position === 3 ? "RD" : "TH"}</small></div>
        <p>Final time ${r.time.toFixed(2)}s · ${LAPS} laps · Ember Loop</p>
        <button id="again-button" type="button">Race again</button>
      </div>`;
    return;
  }
  overlay.innerHTML = "";
}
