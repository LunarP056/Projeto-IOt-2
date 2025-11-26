import { saveConfig, loadConfig } from "./states/configState.js";

document.addEventListener("DOMContentLoaded", () => {
  loadConfig();

  const saveBtn = document.getElementById("salvar-config");
  saveBtn.addEventListener("click", () => {
    saveConfig();
  });
});
