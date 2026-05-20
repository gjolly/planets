import { G, EPS2, C2_AU2_PER_DAY2 } from "./constants.js";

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

  // Schwarzschild 1PN correction from the Sun on every other body.
  // a_GR = (GM/(c²r³)) · [(4GM/r − v²)·r⃗ + 4(r⃗·v⃗)·v⃗]
  // Reaction on the Sun is ~M_planet/M_sun smaller and ignored.
  const sun = bodies.find(b => b.name === "Sun");
  if (sun) {
    const GMs = G * sun.mass;
    for (const b of bodies) {
      if (b === sun) continue;
      const dx = b.x - sun.x;
      const dy = b.y - sun.y;
      const dz = b.z - sun.z;
      const dvx = b.vx - sun.vx;
      const dvy = b.vy - sun.vy;
      const dvz = b.vz - sun.vz;
      const r2 = dx * dx + dy * dy + dz * dz;
      const r = Math.sqrt(r2);
      const v2 = dvx * dvx + dvy * dvy + dvz * dvz;
      const rdotv = dx * dvx + dy * dvy + dz * dvz;
      const k = GMs / (C2_AU2_PER_DAY2 * r2 * r);
      const rCoeff = 4 * GMs / r - v2;
      const vCoeff = 4 * rdotv;
      b.ax += k * (rCoeff * dx + vCoeff * dvx);
      b.ay += k * (rCoeff * dy + vCoeff * dvy);
      b.az += k * (rCoeff * dz + vCoeff * dvz);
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

// Yoshida 4th-order symplectic composition: three velocity-Verlet sub-steps
// with sizes (w1, w0, w1)·dt where w0 + 2·w1 = 1 and the cancellation of
// 3rd-order error terms forces w1 = 1/(2 − 2^(1/3)).
const W1 = 1 / (2 - Math.cbrt(2));
const W0 = 1 - 2 * W1;

export function yoshida4Step(bodies, dt) {
  velocityVerletStep(bodies, W1 * dt);
  velocityVerletStep(bodies, W0 * dt);
  velocityVerletStep(bodies, W1 * dt);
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
