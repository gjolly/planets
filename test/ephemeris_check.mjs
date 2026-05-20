// Ephemeris benchmark: runs the 3D N-body integrator from J2000 to 2030-Jan-01
// and compares each body's ecliptic (x,y) position against JPL Horizons reference
// vectors. Also finds Halley's 3D closest approach as an energy-drift probe —
// Halley's high eccentricity (e≈0.967) means even tiny period errors compound
// into large timing errors over its 75-year orbit.
//
// Usage: node test/ephemeris_check.mjs
//
// Expected errors at 2030:
//   Planets: <0.1 AU for most; residuals from missing Moon gravity, relativistic
//     precession, and unmodeled minor bodies.
//   Halley / Pluto: still somewhat large because the JPL reference uses the full
//     3D position while we compare only x,y here; use the perihelion section for
//     a clean 3D accuracy check.

import { makeBodies } from '../src/bodies.js';
import { computeAccelerations, velocityVerletStep } from '../src/physics.js';
import { DT_DAYS, J2000_EPOCH_MS } from '../src/constants.js';

// JPL Horizons 2030-Jan-01 12:00 TDB, heliocentric ecliptic J2000, AU.
// Retrieved via https://ssd.jpl.nasa.gov/horizons.api
const REFS_2030 = {
  Mercury: { x: -8.474713e-02, y:  3.005643e-01 },
  Venus:   { x: -9.590638e-02, y:  7.126809e-01 },
  Earth:   { x: -1.824590e-01, y:  9.662727e-01 },
  Mars:    { x:  1.281511,     y: -5.141832e-01 },
  Jupiter: { x: -4.015455,     y: -3.641463     },
  Saturn:  { x:  5.501864,     y:  7.269534     },
  Uranus:  { x:  4.526897,     y:  1.867924e+01 },
  Neptune: { x:  2.940602e+01, y:  5.103144     },
  Pluto:   { x:  2.305969e+01, y: -2.798181e+01 },
  Ceres:   { x:  2.826894,     y: -7.695534e-01 },
  Halley:  { x: -1.860520e+01, y:  2.747267e+01 },
};

// Halley's next perihelion per JPL Horizons record 90000030 (1986 apparition):
// ~2061-Jul-12, 3D distance ~0.587 AU.
// The 2D sim will see a somewhat different minimum 2D distance because it ignores
// Halley's z-component (~0.20 AU at perihelion due to 162° inclination).
const HALLEY_PERIHELION_REF = { date: '2061-Jul-12', dist3D: 0.5862 };

const bodies = makeBodies();
computeAccelerations(bodies);

const TARGET_2030_MS = Date.UTC(2030, 0, 1, 12);
const TARGET_END_MS  = Date.UTC(2065, 0, 1, 12);
const dtMs = DT_DAYS * 86400000;

let t = J2000_EPOCH_MS;
let printed2030 = false;

let halleyMinDist = Infinity;
let halleyMinDate = null;
let prevHalleyDist = Infinity;
let pastPerihelion = false;

while (t <= TARGET_END_MS) {
  if (!printed2030 && t >= TARGET_2030_MS) {
    const rows = [];
    for (const b of bodies) {
      if (b.name === 'Sun') continue;
      const ref = REFS_2030[b.name];
      if (!ref) continue;
      const dx = b.x - ref.x;
      const dy = b.y - ref.y;
      rows.push({ name: b.name, dx, dy, err: Math.sqrt(dx*dx + dy*dy) });
    }

    const maxLen = Math.max(...rows.map(r => r.name.length));
    console.log('\n=== 2D position error at 2030-Jan-01 (AU) vs JPL Horizons ===');
    console.log('Body'.padEnd(maxLen) + '   Δ (AU)   note');
    console.log('-'.repeat(maxLen + 28));
    for (const r of rows) {
      console.log(r.name.padEnd(maxLen) + '   ' + r.err.toFixed(4));
    }
    printed2030 = true;
  }

  const halley = bodies.find(b => b.name === 'Halley');
  if (halley && t > TARGET_2030_MS) {
    const dist = Math.sqrt(halley.x * halley.x + halley.y * halley.y + halley.z * halley.z);
    if (!pastPerihelion) {
      if (dist < halleyMinDist) {
        halleyMinDist = dist;
        halleyMinDate = new Date(t).toISOString().slice(0, 10);
      } else if (dist > prevHalleyDist + 0.01) {
        pastPerihelion = true;
      }
    }
    prevHalleyDist = dist;
  }

  velocityVerletStep(bodies, DT_DAYS);
  t += dtMs;
}

console.log('\n=== Halley perihelion ===');
console.log('Sim:           ' + halleyMinDate + ', dist = ' + halleyMinDist.toFixed(4) + ' AU');
console.log('JPL reference: ' + HALLEY_PERIHELION_REF.date + ', dist = ' + HALLEY_PERIHELION_REF.dist3D + ' AU');
