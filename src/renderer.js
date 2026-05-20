const TRAIL_MAX = 1500;

export function makeCamera(width, height) {
  return {
    width,
    height,
    offsetX: 0,
    offsetY: 0,
    scale: Math.min(width, height) / 70,
  };
}

export function resizeCamera(camera, width, height) {
  camera.width = width;
  camera.height = height;
}

export function worldToScreen(camera, x, y) {
  return [
    (x - camera.offsetX) * camera.scale + camera.width / 2,
    -(y - camera.offsetY) * camera.scale + camera.height / 2,
  ];
}

export function screenToWorld(camera, sx, sy) {
  return [
    (sx - camera.width / 2) / camera.scale + camera.offsetX,
    -(sy - camera.height / 2) / camera.scale + camera.offsetY,
  ];
}

export function makeTrails(bodies) {
  return bodies.map(() => []);
}

export function pushTrails(bodies, trails, lockedBody) {
  const ox = lockedBody ? lockedBody.x : 0;
  const oy = lockedBody ? lockedBody.y : 0;
  for (let i = 0; i < bodies.length; i++) {
    const t = trails[i];
    t.push(bodies[i].x - ox, bodies[i].y - oy);
    if (t.length > TRAIL_MAX * 2) t.splice(0, t.length - TRAIL_MAX * 2);
  }
}

export function clearTrails(trails) {
  for (const t of trails) t.length = 0;
}

export function bodyRadiusPx(body) {
  const r = 2.4 * Math.log10(Math.max(body.radiusKm, 100)) - 2;
  return Math.max(2, Math.min(20, r));
}

export function drawFrame(ctx, bodies, camera, trails, showTrails, showLabels, lockedBody) {
  const ox = lockedBody ? lockedBody.x : 0;
  const oy = lockedBody ? lockedBody.y : 0;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, camera.width, camera.height);

  if (showTrails) {
    ctx.lineWidth = 1;
    for (let i = 0; i < bodies.length; i++) {
      const t = trails[i];
      if (t.length < 4) continue;
      ctx.strokeStyle = bodies[i].color;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      const [sx0, sy0] = worldToScreen(camera, t[0], t[1]);
      ctx.moveTo(sx0, sy0);
      for (let k = 2; k < t.length; k += 2) {
        const [sx, sy] = worldToScreen(camera, t[k], t[k + 1]);
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  for (const b of bodies) {
    const [sx, sy] = worldToScreen(camera, b.x - ox, b.y - oy);
    const rPx = bodyRadiusPx(b);

    if (b.name === "Sun") {
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rPx * 3);
      grad.addColorStop(0, "rgba(255, 220, 120, 0.7)");
      grad.addColorStop(1, "rgba(255, 220, 120, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rPx * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fill();

    if (b === lockedBody) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, rPx + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (showLabels) {
    ctx.font = "13px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (const b of bodies) {
      const [sx, sy] = worldToScreen(camera, b.x - ox, b.y - oy);
      const rPx = bodyRadiusPx(b);
      const lx = sx + rPx + 6;
      const ly = sy;
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.fillText(b.name, lx + 1, ly + 1);
      ctx.fillStyle = b.color;
      ctx.fillText(b.name, lx, ly);
    }
  }
}
