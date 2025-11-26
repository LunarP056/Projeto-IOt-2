import { mensagemErro } from "./toastManager.js";

lucide.createIcons();

const apiUrl = "/monitoramento/por-usuario";

const bpmEl = document.getElementById("media-bpm");
const distEl = document.getElementById("media-distancia");
const luxEl = document.getElementById("media-lux");

const sessaoIdEl = document.getElementById("session-id");
const sessaoDateEl = document.getElementById("session-date");

const eficaciaChartCanvas = document.getElementById("eficaciaChart");

const carregarRelatorio = async () => {
  try {
    const response = await fetch(apiUrl);
    const json = await response.json();

    if (!json.ok || !json.dados.length) {
      mensagemErro(json.msg || "Nenhuma sessão encontrada.");
      return;
    }

    const dados = json.dados;
    const grupo = {};
    dados.forEach((d) => {
      if (!grupo[d.sessao_id]) grupo[d.sessao_id] = [];
      grupo[d.sessao_id].push(d);
    });

    const sessoesOrdenadas = Object.keys(grupo)
      .sort((a, b) => b - a)
      .slice(0, 20)
      .reverse();

    const labels = [];
    const eficaciaData = [];
    const mediasBPM = [];
    const mediasDist = [];
    const mediasLux = [];

    sessoesOrdenadas.forEach((sessaoId) => {
      const sessao = grupo[sessaoId];
      const mediaBPM =
        sessao.reduce((acc, d) => acc + d.frequencia_piscadas, 0) /
        sessao.length;
      const mediaDist =
        sessao.reduce((acc, d) => acc + d.distancia_tela, 0) / sessao.length;
      const mediaLux =
        sessao.reduce((acc, d) => acc + d.iluminacao_ambiente, 0) /
        sessao.length;

      let score = 100;
      sessao.forEach((d) => {
        if (
          d.distancia_tela < d.sessao.minima_distancia ||
          d.distancia_tela > d.sessao.maxima_distancia
        )
          score -= 30;
        if (
          d.iluminacao_ambiente < d.sessao.minima_luminosidade ||
          d.iluminacao_ambiente > d.sessao.maxima_luminosidade
        )
          score -= 30;
        if (d.frequencia_piscadas < d.sessao.minimo_piscadas) score -= 20;
      });

      labels.push("S" + sessaoId);
      eficaciaData.push(score);
      mediasBPM.push(mediaBPM);
      mediasDist.push(mediaDist);
      mediasLux.push(mediaLux);
    });

    const ultimaSessaoId = sessoesOrdenadas[sessoesOrdenadas.length - 1];
    const ultimaSessao = grupo[ultimaSessaoId];
    const mediaBPMUlt = mediasBPM[mediasBPM.length - 1];
    const mediaDistUlt = mediasDist[mediasDist.length - 1];
    const mediaLuxUlt = mediasLux[mediasLux.length - 1];

    bpmEl.textContent = mediaBPMUlt.toFixed(1) + " ppm";
    distEl.textContent = mediaDistUlt.toFixed(0) + " px";
    luxEl.textContent = mediaLuxUlt.toFixed(0) + " lux";
    sessaoIdEl.textContent = `Sessão: ${ultimaSessaoId}`;

    const formatoData = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    const dadosUltimaSessao = ultimaSessao[0]?.sessao || {};
    const dataInicioSessao = new Date(
      dadosUltimaSessao.data_inicio
    ).toLocaleString("pt-BR", formatoData);
    const dataFimSessao = dadosUltimaSessao?.data_fim
      ? new Date(dadosUltimaSessao.data_fim).toLocaleString(
          "pt-BR",
          formatoData
        )
      : "---";
    sessaoDateEl.innerHTML = `Início: ${dataInicioSessao}<br>Fim: ${dataFimSessao}`;

    const extraData = sessoesOrdenadas.map((sessaoId, idx) => {
      const mediaBPM = mediasBPM[idx];
      const mediaDist = mediasDist[idx];
      const mediaLux = mediasLux[idx];

      const sessao = grupo[sessaoId][0]?.sessao || {};
      const {
        minimo_piscadas,
        maximo_piscadas,
        minima_distancia,
        maxima_distancia,
        minima_luminosidade,
        maxima_luminosidade,
      } = sessao;

      const orientacoes = [];
      if (mediaBPM > maximo_piscadas) orientacoes.push("Piscando demais!");
      if (mediaBPM < minimo_piscadas) orientacoes.push("Tente piscar mais!");
      if (mediaDist < minima_distancia)
        orientacoes.push("Muito perto da tela!");
      if (mediaDist > maxima_distancia)
        orientacoes.push("Muito longe da tela!");
      if (mediaLux < minima_luminosidade)
        orientacoes.push("Ambiente muito escuro!");
      if (mediaLux > maxima_luminosidade)
        orientacoes.push("Ambiente muito iluminado!");

      const comparacoes = [];
      if (idx > 0) {
        if (mediaBPM > mediasBPM[idx - 1]) comparacoes.push("PPM ↑");
        if (mediaBPM < mediasBPM[idx - 1]) comparacoes.push("PPM ↓");
        if (mediaDist > mediasDist[idx - 1]) comparacoes.push("Dist ↑");
        if (mediaDist < mediasDist[idx - 1]) comparacoes.push("Dist ↓");
        if (mediaLux > mediasLux[idx - 1]) comparacoes.push("Lux ↑");
        if (mediaLux < mediasLux[idx - 1]) comparacoes.push("Lux ↓");
      }

      return {
        mediaBPM,
        mediaDist,
        mediaLux,
        orientacoes,
        comparacoes,
        limites: {
          minimo_piscadas,
          maximo_piscadas,
          minima_distancia,
          maxima_distancia,
          minima_luminosidade,
          maxima_luminosidade,
        },
      };
    });

    new Chart(eficaciaChartCanvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            extraData,
            fill: true,
            tension: 0.3,
            data: eficaciaData,
            label: "Eficácia (%)",
            borderColor: "#0284c7",
            backgroundColor: "rgba(14,165,233,0.2)",
          },
        ],
      },
      options: {
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                const idx = context.dataIndex;
                const d = context.dataset.extraData[idx];

                const ppmMedio = d.mediaBPM.toFixed(1);
                const luxMedio = d.mediaLux.toFixed(0);
                const distanciaMedia = d.mediaDist.toFixed(0);

                const limites = d?.limites || {};
                const {
                  minimo_piscadas,
                  maximo_piscadas,
                  minima_distancia,
                  maxima_distancia,
                  minima_luminosidade,
                  maxima_luminosidade,
                } = limites;

                const idealPPM = `${minimo_piscadas}-${maximo_piscadas}`;
                const idealDistancia = `${minima_distancia}-${maxima_distancia}`;
                const idealLuminosidade = `${minima_luminosidade}-${maxima_luminosidade}`;

                const lines = [
                  `Eficácia: ${context.formattedValue}%`,
                  `PPM médio: ${ppmMedio} ppm (ideal ${idealPPM})`,
                  `Distância média: ${distanciaMedia} px (ideal ${idealDistancia})`,
                  `Lux médio: ${luxMedio} lux (ideal ${idealLuminosidade})`,
                ];

                if (d.orientacoes?.length) {
                  lines.push("");
                  d.orientacoes.forEach((o) => lines.push("⚠ " + o));
                }

                if (d.comparacoes.length) {
                  lines.push("");
                  lines.push("Comparação: " + d.comparacoes.join(" | "));
                }

                return lines;
              },
            },
          },
        },
        scales: { y: { suggestedMin: 0, suggestedMax: 100 } },
      },
    });

    prepararCSV(dados);
  } catch (err) {
    console.error(err);
    mensagemErro("Erro inesperado ao gerar relatório.");
  }
};

const prepararCSV = (dados) => {
  document.getElementById("exportBtn").onclick = () => {
    const csvLines = [
      [
        "ID",
        "Sessão",
        "Piscadas",
        "PPM",
        "PPM Ideal Min",
        "PPM Ideal Max",
        "Distância",
        "Distância Ideal Min",
        "Distância Ideal Max",
        "Lux",
        "Lux Ideal Min",
        "Lux Ideal Max",
        "Situacao Piscadas",
        "Situacao Distancia",
        "Situacao Iluminacao",
        "Data",
      ],
    ];

    dados.forEach((d) => {
      const s = d.sessao || {};
      csvLines.push([
        d.id,
        d.sessao_id,
        d.quantidade_piscadas,
        d.frequencia_piscadas,
        s.minimo_piscadas,
        s.maximo_piscadas,
        d.distancia_tela,
        s.minima_distancia,
        s.maxima_distancia,
        d.iluminacao_ambiente,
        s.minima_luminosidade,
        s.maxima_luminosidade,
        d.situacao_piscadas,
        d.situacao_distancia_tela,
        d.situacao_iluminacao_ambiente,
        d.data_criacao,
      ]);
    });

    const csv = csvLines.map((l) => l.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "relatorio_todas_sessoes.csv";
    link.click();
  };
};

carregarRelatorio();
