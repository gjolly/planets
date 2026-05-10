import { DT_DAYS, J2000_EPOCH_MS } from "./constants.js";
import { makeBodies } from "./bodies.js";
import {
  computeAccelerations,
  velocityVerletStep,
  totalEnergy,
} from "./physics.js";
import {
  makeCamera,
  resizeCamera,
  drawFrame,
  makeTrails,
  pushTrails,
  clearTrails,
} from "./renderer.js";
import { bindControls } from "./controls.js";

const canvas = document.getElementById("sim");
const ctx = canvas.getContext("2d");
const dpr = window.devicePixelRatio || 1;

const bodies = makeBodies();
computeAccelerations(bodies);
const trails = makeTrails(bodies);
const initialEnergy = totalEnergy(bodies);

const state = {
  paused: false,
  showTrails: true,
  showLabels: true,
  substeps: 8,
  timeDirection: 1,
  simDays: 0,
  trailSampleCounter: 0,
};

const camera = makeCamera(window.innerWidth, window.innerHeight);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  resizeCamera(camera, w, h);
}
resize();
window.addEventListener("resize", resize);

function resetView() {
  camera.offsetX = 0;
  camera.offsetY = 0;
  camera.scale = Math.min(camera.width, camera.height) / 70;
  clearTrails(trails);
}

bindControls(canvas, camera, state, resetView);

const dateEl = document.getElementById("date");
const elapsedEl = document.getElementById("elapsed");
const energyEl = document.getElementById("energy");
const fpsEl = document.getElementById("fps");

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

let lastFrameTime = performance.now();
let fpsEma = 60;
let trailEvery = 4;

function frame(now) {
  const frameMs = now - lastFrameTime;
  lastFrameTime = now;
  fpsEma = fpsEma * 0.9 + (1000 / Math.max(frameMs, 1)) * 0.1;

  if (!state.paused && state.substeps > 0 && state.timeDirection !== 0) {
    const dt = DT_DAYS * state.timeDirection;
    for (let i = 0; i < state.substeps; i++) {
      velocityVerletStep(bodies, dt);
      state.simDays += dt;
      state.trailSampleCounter++;
      if (state.trailSampleCounter >= trailEvery) {
        state.trailSampleCounter = 0;
        pushTrails(bodies, trails);
      }
    }
  }

  drawFrame(ctx, bodies, camera, trails, state.showTrails, state.showLabels);

  const simDate = new Date(J2000_EPOCH_MS + state.simDays * 86400000);
  dateEl.textContent = dateFormatter.format(simDate);
  const years = state.simDays / 365.25;
  elapsedEl.textContent = `T+${years.toFixed(2)} yr`;
  const drift = (totalEnergy(bodies) - initialEnergy) / Math.abs(initialEnergy);
  energyEl.textContent = `ΔE/E₀ = ${drift.toExponential(2)}`;
  fpsEl.textContent = `${fpsEma.toFixed(0)} fps`;

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
