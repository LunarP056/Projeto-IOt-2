import { logout } from "./auth.js";
import { mensagemSucesso, executarToastsPendentes } from "./toastManager.js";

executarToastsPendentes();

document.getElementById("btn-logout")?.addEventListener("click", async () => {
  const data = await logout();

  if (data.ok) {
    mensagemSucesso("Até a próxima!");
    window.location.href = "/Login";
  }
});

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("toggle-password")) {
    const input = e.target.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
    e.target.textContent = input.type === "password" ? "👁️" : "🙈";
  }
});
