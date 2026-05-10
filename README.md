# planets

A 2D solar system simulation in the browser. Newtonian gravity integrated with
velocity Verlet — a symplectic scheme that conserves energy well over many
orbits.

The Sun, all eight planets, Pluto, Ceres, and Halley's comet are simulated as
point masses interacting through Newton's law of gravitation. Initial
conditions are heliocentric state vectors near the J2000 epoch
(2000-01-01 12:00 UTC).

![Screeshot](./images/screeshot.png)

## Run it

```sh
npm install
npm run dev
```

Open `http://localhost:5173`.

## Controls

- **Speed**: log slider, 1× to 256× (substeps per animation frame). The physics
  step is fixed at 0.5 days; the slider only changes how many steps run per
  rendered frame, so accuracy is decoupled from playback speed.
- **Pause** / `Space`: freeze positions; trails remain visible.
- **Trails**: toggle the per-body orbit trails.
- **Labels**: toggle body name labels.
- **Reset view**: re-center the camera and clear trails.
- **Drag**: pan.
- **Mouse wheel**: zoom toward the cursor.

## HUD

- Simulated UTC date (epoch + integrated days).
- Elapsed years since start.
- `ΔE/E₀` — running fractional drift of total mechanical energy. With velocity
  Verlet this oscillates within a small bound and shows no secular trend; a
  growing magnitude would mean a bug in the integrator.
- Frame rate.

## Units

Internally the simulation uses astronomical units: distance in AU, time in
days, mass in solar masses. With these units the gravitational constant is
`G = 4π² / 365.25² ≈ 2.96 × 10⁻⁴`.
