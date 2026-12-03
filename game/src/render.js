import { WIDTH, HEIGHT, LAPS } from "./config.js";
import { drawTrack, drawMiniMap } from "./track.js";

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(7,19,30,${alpha})`;
  ctx.strokeStyle = "rgba(75,224,210,.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

function drawCar(ctx, car) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  ctx.shadowColor = car.color;
  ctx.shadowBlur = car.player ? 16 : 8;

  ctx.fillStyle = "rgba(0,0,0,.38)";
  ctx.fillRect(-20, -13, 40, 26);

  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(10, -11);
  ctx.lineTo(-16, -12);
  ctx.lineTo(-22, -6);
  ctx.lineTo(-22, 6);
  ctx.lineTo(-16, 12);
  ctx.lineTo(10, 11);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = car.accent;
  ctx.fillRect(-8, -8, 14, 16);
  ctx.fillStyle = "rgba(235,245,252,.85)";
  ctx.fillRect(2, -6, 8, 12);

  ctx.fillStyle = "#07131e";
  for (const x of [-15, 10]) {
    ctx.fillRect(x - 3, -15, 8, 4);
    ctx.fillRect(x - 3, 11, 8, 4);
  }

  ctx.fillStyle = "#07131e";
  ctx.font = "800 10px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(car.number, -1, 4);
  ctx.restore();
}

function drawHUD(ctx, track, cars, state) {
  const player = cars.find((c) => c.player);
  const standings = [...cars].sort((a, b) => b.progress - a.progress);
  const position = standings.indexOf(player) + 1;
  const kmh = Math.round(player.speed * 0.78);

  panel(ctx, 24, 22, 270, 96);
  ctx.fillStyle = "#4be0d2";
  ctx.font = "800 14px Segoe UI, sans-serif";
  ctx.fillText("EMBER LOOP", 42, 48);
  ctx.fillStyle = "#eef7ff";
  ctx.font = "800 34px Segoe UI, sans-serif";
  ctx.fillText(`LAP ${Math.min(player.lap, LAPS)}/${LAPS}`, 42, 88);
  ctx.fillStyle = "#91a9bd";
  ctx.font = "700 14px Segoe UI, sans-serif";
  ctx.fillText(`POSITION ${position}/${cars.length}`, 42, 110);

  panel(ctx, WIDTH - 274, 22, 250, 96);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 46px Segoe UI, sans-serif";
  ctx.fillText(String(kmh).padStart(3, "0"), WIDTH - 46, 78);
  ctx.fillStyle = "#91a9bd";
  ctx.font = "700 14px Segoe UI, sans-serif";
  ctx.fillText("KM/H", WIDTH - 46, 104);
  ctx.textAlign = "left";

  panel(ctx, 24, HEIGHT - 92, 360, 68, 0.68);
  ctx.fillStyle = "#cfe6f5";
  ctx.font = "600 13px Segoe UI, sans-serif";
  ctx.fillText("W/↑ GAS   S/↓ BRAKE   A D / ← → STEER", 42, HEIGHT - 62);
  ctx.fillStyle = "#91a9bd";
  ctx.fillText("Brake early for hairpins · mouse steers", 42, HEIGHT - 40);

  if (player.drift || player.scrape) {
    panel(ctx, WIDTH / 2 - 86, HEIGHT - 96, 172, 50, 0.86);
    ctx.fillStyle = player.scrape ? "#ff826d" : "#ffd166";
    ctx.font = "900 20px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(player.scrape ? "SCRAPE" : "DRIFT", WIDTH / 2, HEIGHT - 64);
    ctx.textAlign = "left";
  }

  drawMiniMap(ctx, track);
  for (const car of cars) {
    const scale = 0.13;
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.arc(WIDTH - 164 + car.x * scale, HEIGHT - 146 + car.y * scale, car.player ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.countdown > 0) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 96px Segoe UI, sans-serif";
    ctx.fillText(state.countdown > 3 ? "GO!" : String(state.countdown), WIDTH / 2, HEIGHT / 2 + 32);
    ctx.textAlign = "left";
  }
}

export function drawScene(ctx, track, cars, state, particles) {
  const bg = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bg.addColorStop(0, "#071522");
  bg.addColorStop(1, "#0d2334");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = "rgba(75,224,210,.055)";
  ctx.lineWidth = 1;
  for (let x = 0; x < WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < HEIGHT; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  drawTrack(ctx, track);

  for (const p of particles) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const player = cars.find((c) => c.player);
  if (player && player.speed > 180) {
    ctx.strokeStyle = "rgba(235,245,252,.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const y = ((i * 97 + state.time * 260) % HEIGHT);
      ctx.beginPath();
      ctx.moveTo(WIDTH - 160, y);
      ctx.lineTo(WIDTH - 40, y - 18);
      ctx.stroke();
    }
  }

  for (const car of cars) drawCar(ctx, car);
  drawHUD(ctx, track, cars, state);
}
