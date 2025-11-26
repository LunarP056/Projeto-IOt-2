import { login } from "./auth.js";
import { mensagemErro, mensagemSucesso } from "./toastManager.js";

const form = document.getElementById("form-login");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const data = await login(email, senha);

  if (!data.ok) {
    mensagemErro(data.msg);
    return;
  }

  mensagemSucesso(data.msg);
  window.location.href = "/Monitoramento";
});
