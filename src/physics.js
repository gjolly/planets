import { G, EPS2 } from "./constants.js";

export function computeAccelerations(bodies) {
  for (const b of bodies) {
    b.ax = 0;
    b.ay = 0;
    b.az = 0;
  }
  for (let i = 0; i < bodies.length; i++) {
    const bi = bodies[i];
    for (let j = i + 1; j < bodies.length; j++) {
      const bj = bodies[j];
      const dx = bj.x - bi.x;
      const dy = bj.y - bi.y;
      const dz = bj.z - bi.z;
      const r2 = dx * dx + dy * dy + dz * dz + EPS2;
      const inv_r3 = 1 / (r2 * Math.sqrt(r2));
      const sx = G * dx * inv_r3;
      const sy = G * dy * inv_r3;
      const sz = G * dz * inv_r3;
      bi.ax += bj.mass * sx;
      bi.ay += bj.mass * sy;
      bi.az += bj.mass * sz;
      bj.ax -= bi.mass * sx;
      bj.ay -= bi.mass * sy;
      bj.az -= bi.mass * sz;
    }
  }
}

export function velocityVerletStep(bodies, dt) {
  const halfDtSq = 0.5 * dt * dt;
  for (const b of bodies) {
    b.x += b.vx * dt + b.ax * halfDtSq;
    b.y += b.vy * dt + b.ay * halfDtSq;
    b.z += b.vz * dt + b.az * halfDtSq;
    b._axOld = b.ax;
    b._ayOld = b.ay;
    b._azOld = b.az;
  }
  computeAccelerations(bodies);
  const halfDt = 0.5 * dt;
  for (const b of bodies) {
    b.vx += (b._axOld + b.ax) * halfDt;
    b.vy += (b._ayOld + b.ay) * halfDt;
    b.vz += (b._azOld + b.az) * halfDt;
  }
}

export function totalEnergy(bodies) {
  let ke = 0;
  for (const b of bodies) {
    ke += 0.5 * b.mass * (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz);
  }
  let pe = 0;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const bi = bodies[i];
      const bj = bodies[j];
      const dx = bj.x - bi.x;
      const dy = bj.y - bi.y;
      const dz = bj.z - bi.z;
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz + EPS2);
      pe -= (G * bi.mass * bj.mass) / r;
    }
  }
  return ke + pe;
}
