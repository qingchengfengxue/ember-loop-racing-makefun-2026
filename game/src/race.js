import { CAR_SPECS, LAPS } from "./config.js";
import { sample } from "./track.js";
import { updateCar } from "./physics.js";
import { aiInput } from "./ai.js";

function placeCar(car, track, index, lane, progress, speed) {
  const p = sample(track, index);
  car.x = p.x - Math.sin(p.angle) * lane;
  car.y = p.y + Math.cos(p.angle) * lane;
  car.angle = p.angle;
  car.trackIndex = index;
  car.lastIndex = index;
  car.progress = progress;
  car.speed = speed;
  car.lap = Math.max(1, Math.floor(progress / track.length) + 1);
}

export function createRace(track, shot = null) {
  const cars = CAR_SPECS.map((spec, i) => {
    const car = { ...spec, number: i + 1, x: 0, y: 0, angle: 0, speed: 0, trackIndex: 0, lastIndex: 0, progress: 0, lap: 1, off: false, drift: false, scrape: false };
    placeCar(car, track, track.length - 12 - i * 9, (i % 2 ? -17 : 17), -12 - i * 9, 0);
    return car;
  });
  const state = { time: 0, countdown: 4, running: false, finished: false, result: null, shot };
  const particles = [];

  if (shot === "start") {
    state.countdown = 0;
    state.running = false;
  }
  if (shot === "play") {
    state.countdown = 0;
    state.running = true;
    placeCar(cars[0], track, track.length - 34, -14, LAPS * 0 + 2 * track.length - 34, 184);
    placeCar(cars[1], track, track.length - 12, 16, 2 * track.length - 12, 196);
    placeCar(cars[2], track, track.length - 62, -22, 2 * track.length - 62, 172);
    placeCar(cars[3], track, track.length - 88, 22, 2 * track.length - 88, 168);
    cars[0].drift = true;
    for (let i = 0; i < 16; i++) {
      particles.push({ x: cars[0].x - 12 - i * 2, y: cars[0].y + Math.sin(i) * 8, r: 3 + (i % 3), life: 0.7 - i * 0.025, color: i % 3 === 0 ? "#ffd166" : "#91a9bd", vx: 0, vy: 0 });
    }
  }
  if (shot === "finish") {
    state.countdown = 0;
    state.running = false;
    state.finished = true;
    state.result = { position: 1, time: 134.36 };
    placeCar(cars[0], track, 8, -16, 3 * track.length + 8, 0);
    placeCar(cars[1], track, 28, 18, 3 * track.length - 20, 0);
    placeCar(cars[2], track, 46, -20, 3 * track.length - 46, 0);
    placeCar(cars[3], track, 64, 20, 3 * track.length - 64, 0);
  }
  return { cars, state, particles };
}

export function updateRace(track, cars, state, input, dt, particles) {
  if (state.countdown > 0) {
    state.countdown -= dt;
    return;
  }
  if (!state.running || state.finished) return;
  if (state.shot === "play") return;

  state.time += dt;
  for (const car of cars) {
    const control = car.player ? input : aiInput(car, track, cars);
    updateCar(car, track, control, dt);

    if (car.player && (car.scrape || car.drift)) {
      particles.push({
        x: car.x - Math.cos(car.angle) * 18,
        y: car.y - Math.sin(car.angle) * 18,
        r: car.scrape ? 5 : 3,
        life: 0.85,
        color: car.scrape ? "#ff826d" : "#ffd166",
        vx: Math.sin(state.time * 7 + car.progress * 0.07) * 18,
        vy: Math.cos(state.time * 9 + car.progress * 0.05) * 18,
      });
    }
  }

  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 1.25;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].life <= 0) particles.splice(i, 1);
  }

  const player = cars.find((c) => c.player);
  if (player.progress >= LAPS * track.length) {
    const standings = [...cars].sort((a, b) => b.progress - a.progress);
    state.finished = true;
    state.running = false;
    state.result = { position: standings.indexOf(player) + 1, time: state.time };
  }
}
