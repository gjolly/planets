# CLAUDE.md

Notes for future Claude sessions working on this repo.

## What this is

A self-contained 2D solar system simulation. Vite + vanilla JS, no framework,
no UI library. The dev server is `npm run dev` (Vite, port 5173).

## File map

- `index.html` — canvas, control panel, HUD. All styles inline.
- `src/constants.js` — `G`, `EPS2` softening, `DT_DAYS = 0.5`, `J2000_EPOCH_MS`.
- `src/bodies.js` — `makeBodies()` returns the J2000 state-vector table for
  Sun + 8 planets + Pluto + Ceres + Halley. Each body is a plain object with
  `name`, `mass` (solar masses), `radiusKm` (display only), `color`, and
  `x, y, vx, vy` in AU and AU/day.
- `src/physics.js` — `computeAccelerations` (O(N²) pair-symmetric Newton),
  `velocityVerletStep` (kick-drift-kick form sharing the acceleration buffer
  via `_axOld` / `_ayOld` on each body), and `totalEnergy` for the HUD.
- `src/renderer.js` — `Camera` (offset + scale, pixels per AU), pan/zoom math,
  trail buffers (flat `[x,y,x,y,...]` arrays per body, capped at `TRAIL_MAX`),
  body drawing with a Sun glow.
- `src/controls.js` — DOM event wiring. The speed slider value `v` maps to
  `substeps = round(2^v)`.
- `src/main.js` — entry: builds bodies, runs the rAF loop, updates the HUD.

## Conventions and invariants

- **Units throughout are AU / day / M☉.** `G ≈ 2.96e-4`. Don't introduce SI
  units anywhere — the constants and state vectors all assume AU/day/M☉.
- **Y axis is up in world space** (`worldToScreen` flips Y for screen). Bodies
  orbit counter-clockwise viewed from north, matching real solar system
  prograde motion.
- **Physics step is fixed at 0.5 days.** The speed slider changes
  `substeps` per frame, never `dt`. This decouples accuracy from playback.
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

For headless smoke testing without a browser: `node` can `import` the ESM
modules directly with absolute paths (`import "/home/.../src/physics.js"`),
which is useful for quick integrator checks.

## Things that look like opportunities but aren't

- **Don't add per-body `vx, vy, ax, ay` typed arrays for "performance."** N is
  ~12. The plain-object layout is fine and far easier to read.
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
