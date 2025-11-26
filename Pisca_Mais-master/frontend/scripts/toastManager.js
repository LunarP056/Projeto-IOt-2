import showToast from "./toast.js";

const CHAVE = "toasts_pendentes";

export const mensagemSucesso = (msg, duracao) =>
  adicionarToast(msg, "success", duracao);

export const mensagemErro = (msg, duracao) =>
  adicionarToast(msg, "error", duracao);

export const mensagemAtencao = (msg, duracao) =>
  adicionarToast(msg, "warning", duracao);

export const adicionarToast = (msg, tipo = "info", duracao = 4000) => {
  const novoToast = {
    msg,
    tipo,
    duracao,
    criadoEm: Date.now(),
  };

  const lista = JSON.parse(sessionStorage.getItem(CHAVE) || "[]");
  lista.push(novoToast);
  sessionStorage.setItem(CHAVE, JSON.stringify(lista));

  showToast(msg, tipo, duracao);
};

export const executarToastsPendentes = () => {
  const lista = JSON.parse(sessionStorage.getItem(CHAVE) || "[]");
  if (!lista.length) return;

  const agora = Date.now();
  const restantes = [];

  lista.forEach((t) => {
    const tempoPassado = agora - t.criadoEm;

    if (tempoPassado < t.duracao) {
      const tempoRestante = t.duracao - tempoPassado;
      showToast(t.msg, t.tipo, tempoRestante);
      restantes.push(t);
    }
  });

  sessionStorage.setItem(CHAVE, JSON.stringify(restantes));
};
