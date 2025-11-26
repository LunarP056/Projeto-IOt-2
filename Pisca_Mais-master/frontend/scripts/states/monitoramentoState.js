import { enviarMonitoramento } from "../monitoramento.js";

class MonitoramentoState {
  constructor() {
    this.intervalo = null;
    this.ativo = false;
    this.ultimoDado = null;
  }

  atualizarDados(dados) {
    this.ultimoDado = dados;
  }

  iniciar() {
    if (this.ativo) return;
    this.ativo = true;

    this._enviarRegistro();

    this.intervalo = setInterval(() => {
      this._enviarRegistro();
    }, 10000);
  }

  parar() {
    if (!this.ativo) return;

    this._enviarRegistro();

    clearInterval(this.intervalo);
    this.intervalo = null;
    this.ativo = false;
  }

  async _enviarRegistro() {
    try {
      if (!this.ultimoDado) return;
      await enviarMonitoramento(this.ultimoDado);
    } catch (err) {
      console.error("Erro ao salvar monitoramento:", err);
    }
  }
}

export const monitoramentoState = new MonitoramentoState();
