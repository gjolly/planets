import { DT_DAYS, J2000_EPOCH_MS } from "./constants.js";
import { makeBodies } from "./bodies.js";
import {
  computeAccelerations,
  yoshida4Step,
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
  lockedIndex: null,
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

function setLocked(index) {
  if (state.lockedIndex === index) return;
  state.lockedIndex = index;
  camera.offsetX = 0;
  camera.offsetY = 0;
  clearTrails(trails);
  lockedEl.textContent = index == null ? "" : `Locked: ${bodies[index].name}`;
}

const dateEl = document.getElementById("date");
const elapsedEl = document.getElementById("elapsed");
const energyEl = document.getElementById("energy");
const fpsEl = document.getElementById("fps");
const lockedEl = document.getElementById("locked");

bindControls(canvas, camera, state, bodies, resetView, setLocked);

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

  const lockedBody = state.lockedIndex != null ? bodies[state.lockedIndex] : null;

  if (!state.paused && state.substeps > 0 && state.timeDirection !== 0) {
    const dt = DT_DAYS * state.timeDirection;
    for (let i = 0; i < state.substeps; i++) {
      yoshida4Step(bodies, dt);
      state.simDays += dt;
      state.trailSampleCounter++;
      if (state.trailSampleCounter >= trailEvery) {
        state.trailSampleCounter = 0;
        pushTrails(bodies, trails, lockedBody);
      }
    }
  }

  drawFrame(ctx, bodies, camera, trails, state.showTrails, state.showLabels, lockedBody);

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
