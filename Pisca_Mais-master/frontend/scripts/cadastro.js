import { cadastrar, login } from "./auth.js";
import { mensagemErro, mensagemSucesso } from "./toastManager.js";

const form = document.getElementById("form-cadastro");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const email = document.getElementById("email").value;
  const telefone = document.getElementById("telefone").value;
  const senha = document.getElementById("senha").value;

  const data = await cadastrar(nome, email, telefone, senha);

  if (!data.ok) {
    mensagemErro(data.msg);
    return null;
  }

  mensagemSucesso(data.msg);

  setTimeout(async () => {
    const loginData = await login(email, senha);

    if (!loginData.ok) {
      mensagemErro(loginData.msg);
      return null;
    }

    mensagemSucesso(loginData.msg);
    window.location.href = "/Monitoramento";
  }, 1000);
});
