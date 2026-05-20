# CLAUDE.md

Notes for future Claude sessions working on this repo.

## What this is

A self-contained solar system simulation: 3D Newtonian physics with a 2D
top-down view of the ecliptic. Vite + vanilla JS, no framework, no UI library.
The dev server is `npm run dev` (Vite, port 5173).

## File map

- `index.html` — canvas, control panel, HUD. All styles inline.
- `src/constants.js` — `G`, `EPS2` softening (currently 0), `DT_DAYS = 0.25`,
  `J2000_EPOCH_MS`, speed of light `C_AU_PER_DAY` / `C2_AU2_PER_DAY2`.
- `src/bodies.js` — `makeBodies()` returns the J2000 state-vector table for
  Sun + 8 planets + Moon + Pluto + Ceres + Halley. Each body is a plain object
  with `name`, `mass` (solar masses), `radiusKm` (display only), `color`, and
  3D state `x, y, z, vx, vy, vz` in AU and AU/day. Positions are heliocentric
  ecliptic J2000 — the Z component is the out-of-ecliptic offset (small for
  the planets, large for Pluto and Halley).
- `src/physics.js` — `computeAccelerations` (O(N²) pair-symmetric Newton in
  3D plus a 1PN Schwarzschild correction from the Sun on every other body),
  `velocityVerletStep` (kick-drift-kick form sharing the acceleration buffer
  via `_axOld` / `_ayOld` / `_azOld` on each body), `yoshida4Step` (4th-order
  symplectic composition of three Verlet sub-steps — this is what
  `main.js` and the ephemeris check call), and `totalEnergy` for the HUD.
- `src/renderer.js` — `Camera` (offset + scale, pixels per AU), pan/zoom math,
  trail buffers (flat `[x,y,x,y,...]` arrays per body, capped at `TRAIL_MAX`),
  body drawing with a Sun glow. Rendering projects to the ecliptic XY plane;
  Z is ignored on screen but still drives the physics.
- `src/controls.js` — DOM event wiring. The speed slider value `v` maps to
  `substeps = round(2^(|v|+1))` (the +1 keeps days/sec the same as it was
  at the old `DT_DAYS = 0.5` with `2^|v|` substeps).
- `src/main.js` — entry: builds bodies, runs the rAF loop, updates the HUD.

## Conventions and invariants

- **Units throughout are AU / day / M☉.** `G ≈ 2.96e-4`. Don't introduce SI
  units anywhere — the constants and state vectors all assume AU/day/M☉.
- **State is 3D, view is 2D.** Physics integrates the full `(x, y, z)` state
  in the ecliptic J2000 frame. The renderer projects onto the XY plane (looking
  down the +Z axis). Y axis is up in world space (`worldToScreen` flips Y for
  screen). Bodies orbit counter-clockwise viewed from north, matching real
  solar system prograde motion. Don't try to "fix" inclined orbits by zeroing
  Z — that's the inclination, and it's intentional.
- **Physics step is fixed at 0.25 days.** The speed slider changes
  `substeps` per frame, never `dt`. This decouples accuracy from playback.
  0.25 d (not larger) is the smallest step at which Yoshida 4's 4th-order
  asymptote actually kicks in — at 0.5 d the Moon's 27-day orbit acts as a
  stiffness floor and Yoshida is no better than Verlet.
- **Velocity Verlet expects accelerations to be current at entry** — the
  integrator stashes `b.ax/ay` from the previous step into `b._axOld/_ayOld`
  before recomputing. `computeAccelerations(bodies)` is called once at startup
  to seed.
- **The integrator is symplectic.** Total energy drift should oscillate, not
  grow secularly. The HUD shows `ΔE/E₀` to make this visible. A linear drift
  is a regression — check the velocity update order first.
- **Bodies are mutated in place.** `makeBodies()` returns fresh objects each
  call, but the integrator updates them in place for performance.
- **Trail buffers are flat number arrays** (`[x0, y0, x1, y1, ...]`), not
  arrays of pairs. `TRAIL_MAX` caps the count of points (so the actual array
  length cap is `TRAIL_MAX * 2`).

## Verification

`npm run dev` and eyeball: orbits should be closed (no spirals), Earth's
period ≈ 365 days on the HUD, Jupiter's ≈ 11.86 yr, Halley traces a long
ellipse. Energy drift should stay around `1e-7` over many years.

For a numerical accuracy check, run `node test/ephemeris_check.mjs`. It steps
the integrator from J2000 forward and prints each body's 2030-Jan-01 position
error against JPL Horizons reference vectors, then continues to ~2065 and
reports Halley's 3D perihelion distance and date (JPL ref: 2061-Jul-12,
0.5862 AU). Use this to catch regressions in the integrator or the J2000
initial conditions — a sudden jump in any planet's residual means something
broke. The script imports `src/*.js` directly as ESM, so no build step.

For ad-hoc smoke testing without a browser: `node` can `import` the ESM
modules directly with absolute paths (`import "/home/.../src/physics.js"`).

## Things that look like opportunities but aren't

- **Don't add per-body `vx, vy, vz, ax, ay, az` typed arrays for
  "performance."** N is ~13. The plain-object layout is fine and far easier
  to read.
- **Don't switch to Euler or RK4.** Velocity Verlet is the right tool here —
  symplectic, energy-stable, cheap. RK4 is not symplectic and will leak energy
  over long runs.
- **Don't add a build step beyond Vite.** No bundler config, no transpilation,
  no framework. The point is to keep this readable.
- **Avoid scope creep.** When asked for things like "add probe X" or "show
  spacecraft Y," remember spacecraft trajectories are shaped by propulsive
  maneuvers and timed gravity assists — they cannot be reproduced by an
  N-body integrator from initial state alone. Either pre-script the path
  (separate from the integrator) or decline.

## Tooling note

Node and npm aren't on the user's default PATH on NixOS. If `npm` isn't found,
ask the user to start a nix shell with Node available before running install
or dev commands.
