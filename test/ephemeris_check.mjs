// Ephemeris benchmark: runs the 3D N-body integrator from J2000 to 2030-Jan-01
// and compares each body's heliocentric ecliptic (x,y) position against JPL
// Horizons reference vectors. Also finds Halley's 3D heliocentric closest
// approach as an energy-drift probe — Halley's high eccentricity (e≈0.967)
// means tiny period errors compound into large timing errors over its
// 75-year orbit.
//
// Comparison is in the heliocentric frame (positions relative to the Sun's
// current location). Comparing in the sim's inertial frame instead would
// inject ~0.1 AU of "error" by 2030 from the Sun's drift, since bodies.js
// sets v_sun = 0 at J2000 which gives the SS a small but nonzero net
// momentum.
//
// Usage: node test/ephemeris_check.mjs

import { makeBodies } from '../src/bodies.js';
import { computeAccelerations, yoshida4Step } from '../src/physics.js';
import { DT_DAYS, J2000_EPOCH_MS } from '../src/constants.js';

const AU_KM = 149597870.7;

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
// ~2061-Jul-12, 3D heliocentric distance ~0.587 AU.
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

const sun = bodies.find(b => b.name === 'Sun');

while (t <= TARGET_END_MS) {
  if (!printed2030 && t >= TARGET_2030_MS) {
    const rows = [];
    for (const b of bodies) {
      if (b.name === 'Sun') continue;
      const ref = REFS_2030[b.name];
      if (!ref) continue;
      // Compare heliocentric: subtract Sun's current position. The refs are
      // heliocentric (relative to the Sun's instantaneous location), and our
      // sim integrates everything in an inertial frame in which the Sun
      // drifts (initial v_sun = 0 ⇒ nonzero net system momentum). Without
      // this subtraction the residual is dominated by Sun drift, not by
      // integrator error.
      const dx = (b.x - sun.x) - ref.x;
      const dy = (b.y - sun.y) - ref.y;
      rows.push({ name: b.name, dx, dy, err: Math.sqrt(dx*dx + dy*dy) });
    }

    const maxLen = Math.max(...rows.map(r => r.name.length));
    const kmStrings = rows.map(r => Math.round(r.err * AU_KM).toLocaleString('en-US'));
    const kmWidth = Math.max(...kmStrings.map(s => s.length), 'Δ (km)'.length);
    console.log('\n=== 2D heliocentric position error at 2030-Jan-01 vs JPL Horizons ===');
    console.log('Body'.padEnd(maxLen) + '   ' + 'Δ (km)'.padStart(kmWidth));
    console.log('-'.repeat(maxLen + 3 + kmWidth));
    for (let i = 0; i < rows.length; i++) {
      console.log(rows[i].name.padEnd(maxLen) + '   ' + kmStrings[i].padStart(kmWidth));
    }
    printed2030 = true;
  }

  const halley = bodies.find(b => b.name === 'Halley');
  if (halley && t > TARGET_2030_MS) {
    const hx = halley.x - sun.x, hy = halley.y - sun.y, hz = halley.z - sun.z;
    const dist = Math.sqrt(hx * hx + hy * hy + hz * hz);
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

  yoshida4Step(bodies, DT_DAYS);
  t += dtMs;
}

console.log('\n=== Halley perihelion ===');
console.log('Sim:           ' + halleyMinDate + ', dist = ' + halleyMinDist.toFixed(4) + ' AU');
console.log('JPL reference: ' + HALLEY_PERIHELION_REF.date + ', dist = ' + HALLEY_PERIHELION_REF.dist3D + ' AU');
