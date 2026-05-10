import { screenToWorld } from "./renderer.js";

export function bindControls(canvas, camera, state, onResetView) {
  const speedEl = document.getElementById("speed");
  const speedValEl = document.getElementById("speed-val");
  const pauseEl = document.getElementById("pause");
  const trailsEl = document.getElementById("trails");
  const labelsEl = document.getElementById("labels");
  const resetEl = document.getElementById("reset-view");

  const updateSpeedReadout = () => {
    const v = parseFloat(speedEl.value);
    state.substeps = Math.max(1, Math.round(Math.pow(2, v)));
    speedValEl.textContent = `${state.substeps}×`;
  };
  speedEl.addEventListener("input", updateSpeedReadout);
  updateSpeedReadout();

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
