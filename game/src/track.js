import { TRACK_POINTS, TRACK_WIDTH, WIDTH, HEIGHT } from "./config.js";

const TAU = Math.PI * 2;

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function buildTrack() {
  const pts = TRACK_POINTS;
  const raw = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    for (let s = 0; s < 60; s++) raw.push(catmull(p0, p1, p2, p3, s / 60));
  }
  return raw.map((p, i) => {
    const a = raw[(i - 1 + raw.length) % raw.length];
    const b = raw[(i + 1) % raw.length];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const prev = raw[(i - 4 + raw.length) % raw.length];
    const next = raw[(i + 4) % raw.length];
    const pa = Math.atan2(p.y - prev.y, p.x - prev.x);
    const na = Math.atan2(next.y - p.y, next.x - p.x);
    let d = na - pa;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return { x: p.x, y: p.y, angle, tx: Math.cos(angle), ty: Math.sin(angle), curvature: Math.abs(d) };
  });
}

export function sample(track, index) {
  const n = track.length;
  return track[((Math.round(index) % n) + n) % n];
}

export function nearest(track, x, y) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < track.length; i++) {
    const p = track[i];
    const dx = p.x - x;
    const dy = p.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  return { index: best, distance: Math.sqrt(bestD) };
}

export function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

function tracePath(ctx, track) {
  ctx.beginPath();
  ctx.moveTo(track[0].x, track[0].y);
  for (let i = 1; i < track.length; i++) ctx.lineTo(track[i].x, track[i].y);
  ctx.closePath();
}

export function drawTrack(ctx, track) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  tracePath(ctx, track);
  ctx.lineWidth = TRACK_WIDTH + 22;
  ctx.strokeStyle = "#07131e";
  ctx.stroke();

  tracePath(ctx, track);
  ctx.lineWidth = TRACK_WIDTH + 12;
  ctx.strokeStyle = "#ff826d";
  ctx.setLineDash([18, 18]);
  ctx.stroke();
  ctx.lineDashOffset = 18;
  ctx.strokeStyle = "#f4f7fb";
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;

  tracePath(ctx, track);
  ctx.lineWidth = TRACK_WIDTH;
  ctx.strokeStyle = "#1a2b3b";
  ctx.stroke();

  tracePath(ctx, track);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(235,245,252,.35)";
  ctx.setLineDash([16, 22]);
  ctx.stroke();
  ctx.setLineDash([]);

  const line = track[0];
  ctx.translate(line.x, line.y);
  ctx.rotate(line.angle);
  const cells = 10;
  const cell = TRACK_WIDTH / cells;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < cells; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#f4f7fb" : "#0a1623";
      ctx.fillRect(-10 + row * 10, -TRACK_WIDTH / 2 + col * cell, 10, cell);
    }
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(235,245,252,.72)";
  ctx.font = "700 13px Segoe UI, sans-serif";
  ctx.fillText("START / FINISH", line.x + 14, line.y - TRACK_WIDTH / 2 - 12);
  ctx.restore();
}

export function drawMiniMap(ctx, track) {
  const scale = 0.13;
  const ox = WIDTH - 164;
  const oy = HEIGHT - 146;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  tracePath(ctx, track);
  ctx.lineWidth = TRACK_WIDTH * 1.5;
  ctx.strokeStyle = "rgba(75,224,210,.28)";
  ctx.stroke();
  ctx.restore();
}
