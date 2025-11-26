import { saveSession, loadSession } from "../states/sessionManager.js";
import { mensagemErro, mensagemSucesso } from "../../scripts/toastManager.js";

const CONFIG_KEY = "piscaPlusConfig";

export const loadConfig = () => {
  const config = loadSession(CONFIG_KEY);
  if (!config) return;

  document.getElementById("bpm-min").value = config.bpmMin ?? 20;
  document.getElementById("bpm-max").value = config.bpmMax ?? 40;
  document.getElementById("dist-min").value = config.distMin ?? 300;
  document.getElementById("dist-max").value = config.distMax ?? 500;
  document.getElementById("lux-min").value = config.luxMin ?? 100;
  document.getElementById("lux-max").value = config.luxMax ?? 400;
};

export const saveConfig = () => {
  const bpmMin = Number(document.getElementById("bpm-min").value);
  const bpmMax = Number(document.getElementById("bpm-max").value);
  const distMin = Number(document.getElementById("dist-min").value);
  const distMax = Number(document.getElementById("dist-max").value);
  const luxMin = Number(document.getElementById("lux-min").value);
  const luxMax = Number(document.getElementById("lux-max").value);

  // Checa se algum valor é menor ou igual a zero
  if ([bpmMin, bpmMax, distMin, distMax, luxMin, luxMax].some((v) => v <= 0)) {
    mensagemErro("Não pode preencher valores menores que 0!");
    return false;
  }

  // Checa se mínimos são maiores que máximos
  if (bpmMin > bpmMax) {
    mensagemErro("PPM mínimo não pode ser maior que o máximo!");
    return false;
  }
  if (distMin > distMax) {
    mensagemErro("Distância mínima não pode ser maior que o máximo!");
    return false;
  }
  if (luxMin > luxMax) {
    mensagemErro("Lux mínimo não pode ser maior que o máximo!");
    return false;
  }

  const config = { bpmMin, bpmMax, distMin, distMax, luxMin, luxMax };
  saveSession(CONFIG_KEY, config);
  mensagemSucesso("Configurações salvas com sucesso!");
  window.location.href = "/Monitoramento";
  return true;
};

export const getConfig = () => {
  const config = loadSession(CONFIG_KEY);
  return {
    bpmMin: config?.bpmMin ?? 20,
    bpmMax: config?.bpmMax ?? 40,
    distMin: config?.distMin ?? 300,
    distMax: config?.distMax ?? 500,
    luxMin: config?.luxMin ?? 100,
    luxMax: config?.luxMax ?? 400,
  };
};
