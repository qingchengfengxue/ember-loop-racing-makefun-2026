import { sample, angleDelta, nearest } from "./track.js";
import { clamp } from "./physics.js";

export function aiInput(car, track, cars) {
  const near = nearest(track, car.x, car.y);
  const look = 16 + car.speed * 0.13;
  const target = sample(track, near.index + look);
  const desired = Math.atan2(target.y - car.y, target.x - car.x);
  const error = angleDelta(desired, car.angle);
  const steer = clamp(error * 1.6, -1, 1);

  const ahead = sample(track, near.index + 34);
  let targetSpeed = 220 - ahead.curvature * 950;
  targetSpeed = clamp(targetSpeed, 128, 220);

  const player = cars.find((c) => c.player);
  if (player) {
    const gap = car.progress - player.progress;
    if (gap < -40) targetSpeed *= 1.12;
    if (gap > 40) targetSpeed *= 0.9;
  }

  return {
    steer,
    throttle: car.speed < targetSpeed ? 1 : 0,
    brake: car.speed > targetSpeed + 14 ? 0.8 : 0,
  };
}
