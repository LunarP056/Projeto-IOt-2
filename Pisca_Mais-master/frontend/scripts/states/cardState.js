import { saveSession, loadSession } from "./sessionManager.js";

export const restoreCardState = () => {
  const state = loadSession("monitoramentoState");
  if (!state) return;

  // Restaura valores dos cards
  document.getElementById("bpm-value").textContent = state.bpm ?? 0;
  document.getElementById("distance-value").textContent = state.distance ?? 0;
  document.getElementById("lux-value").textContent = state.lux ?? 0;

  // Restaura mensagens
  document.getElementById("bpm-msg").textContent = state.bpmMsg ?? "";
  document.getElementById("distance-msg").textContent = state.distanceMsg ?? "";
  document.getElementById("lux-msg").textContent = state.luxMsg ?? "";

  // Restaura estilos das cards
  document.getElementById("bpm-card").className = state.bpmClass ?? "";
  document.getElementById("distance-card").className =
    state.distanceClass ?? "";
  document.getElementById("lux-card").className = state.luxClass ?? "";
};

export const saveCardState = (values) => {
  saveSession("monitoramentoState", values);
};
