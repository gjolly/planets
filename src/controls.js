import { screenToWorld } from "./renderer.js";
import { DT_DAYS } from "./constants.js";

const TARGET_FPS = 60;
const SUBSTEPS_MAX = 256;

function formatSpeed(substeps, dir) {
  if (substeps === 0 || dir === 0) return "paused";
  const daysPerSec = substeps * DT_DAYS * TARGET_FPS * dir;
  if (Math.abs(daysPerSec) >= 365) {
    return `${(daysPerSec / 365.25).toFixed(2)} yr/s`;
  }
  return `${daysPerSec.toFixed(0)} d/s`;
}

export function bindControls(canvas, camera, state, onResetView) {
  const speedEl = document.getElementById("speed");
  const speedValEl = document.getElementById("speed-val");
  const pauseEl = document.getElementById("pause");
  const trailsEl = document.getElementById("trails");
  const labelsEl = document.getElementById("labels");
  const resetEl = document.getElementById("reset-view");

  const updateSpeedReadout = () => {
    const v = parseFloat(speedEl.value);
    const mag = Math.abs(v);
    if (mag < 0.05) {
      state.substeps = 0;
      state.timeDirection = 0;
    } else {
      state.substeps = Math.max(1, Math.round(Math.pow(2, mag)));
      state.timeDirection = Math.sign(v);
    }
    speedValEl.textContent = formatSpeed(state.substeps, state.timeDirection);
  };
  speedEl.addEventListener("input", updateSpeedReadout);
  updateSpeedReadout();

  const nudgeSpeed = (delta) => {
    let signed = state.timeDirection * state.substeps + delta;
    signed = Math.max(-SUBSTEPS_MAX, Math.min(SUBSTEPS_MAX, signed));
    if (signed === 0) {
      state.substeps = 0;
      state.timeDirection = 0;
      speedEl.value = "0";
    } else {
      state.substeps = Math.abs(signed);
      state.timeDirection = Math.sign(signed);
      const mag = Math.max(Math.log2(state.substeps), 0.05);
      speedEl.value = String(state.timeDirection * mag);
    }
    speedValEl.textContent = formatSpeed(state.substeps, state.timeDirection);
  };

  const updatePauseLabel = () => {
    pauseEl.textContent = state.paused ? "Resume" : "Pause";
  };
  pauseEl.addEventListener("click", () => {
    state.paused = !state.paused;
    updatePauseLabel();
  });
  updatePauseLabel();

  trailsEl.addEventListener("change", () => {
    state.showTrails = trailsEl.checked;
  });
  state.showTrails = trailsEl.checked;

  labelsEl.addEventListener("change", () => {
    state.showLabels = labelsEl.checked;
  });
  state.showLabels = labelsEl.checked;

  resetEl.addEventListener("click", () => onResetView());

  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowRight") {
      e.preventDefault();
      nudgeSpeed(+1);
      return;
    }
    if (e.code === "ArrowLeft") {
      e.preventDefault();
      nudgeSpeed(-1);
      return;
    }
    if (e.target instanceof HTMLInputElement) return;
    if (e.code === "Space") {
      e.preventDefault();
      state.paused = !state.paused;
      updatePauseLabel();
    }
  });

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [wx, wy] = screenToWorld(camera, sx, sy);
    const factor = Math.pow(1.0015, -e.deltaY);
    camera.scale = Math.max(0.05, Math.min(5000, camera.scale * factor));
    const [wx2, wy2] = screenToWorld(camera, sx, sy);
    camera.offsetX += wx - wx2;
    camera.offsetY += wy - wy2;
  }, { passive: false });

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  canvas.addEventListener("mousedown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("mouseup", () => { dragging = false; });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    camera.offsetX -= dx / camera.scale;
    camera.offsetY += dy / camera.scale;
    lastX = e.clientX;
    lastY = e.clientY;
  });
}
