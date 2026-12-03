import { TRACK_WIDTH } from "./config.js";
import { nearest } from "./track.js";

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function updateCar(car, track, input, dt) {
  const n = track.length;
  const near = nearest(track, car.x, car.y);
  let delta = near.index - car.lastIndex;
  if (delta > n / 2) delta -= n;
  if (delta < -n / 2) delta += n;
  car.progress += delta;
  car.lastIndex = near.index;
  car.trackIndex = near.index;

  const off = near.distance > TRACK_WIDTH / 2 - 4;
  const drag = car.speed * 0.34 + (off ? car.speed * 1.35 : 0);
  car.speed += (input.throttle * 185 - input.brake * 280 - drag) * dt;
  car.speed = clamp(car.speed, 0, off ? 125 : 255);

  const steerForce = input.steer * 1.85 * Math.min(1, car.speed / 105);
  car.angle += steerForce * dt;
  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;

  car.off = off;
  car.drift = Math.abs(input.steer) > 0.62 && car.speed > 120;
  car.scrape = off && car.speed > 60;
  car.lap = Math.max(1, Math.floor(car.progress / n) + 1);
  return near;
}
