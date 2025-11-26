import {
  mensagemErro,
  mensagemSucesso,
  mensagemAtencao,
} from "./toastManager.js";
import { getConfig } from "./states/configState.js";
import { monitoramentoState } from "./states/monitoramentoState.js";
import { saveCardState, restoreCardState } from "./states/cardState.js";

// Tenta restaurar o último estado visual dos cartões (BPM, Distância, Lux)
restoreCardState();

const videoElement = document.getElementById("webcam");
const blinkCountEl = document.getElementById("blink-count");
const bpmEl = document.getElementById("bpm-value");
const distanceEl = document.getElementById("distance-value");
const luxEl = document.getElementById("lux-value");

const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const cameraCard = document.getElementById("camera-card");

const bpmLimitsEl = document.getElementById("bpm-limits");
const distanceLimitsEl = document.getElementById("distance-limits");
const luxLimitsEl = document.getElementById("lux-limits");

// Cartões e mensagens
const bpmCard = document.getElementById("bpm-card");
const bpmMsg = document.getElementById("bpm-msg");
const distanceCard = document.getElementById("distance-card");
const distanceMsg = document.getElementById("distance-msg");
const luxCard = document.getElementById("lux-card");
const luxMsg = document.getElementById("lux-msg");

// Configurações
const FETCH_INTERVAL_MS = 15000; // 15s: alinhado ao limite ThingSpeak
const FETCH_TIMEOUT_MS = 8000; // timeout aumentado para 8s
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1500; // backoff moderado

const { bpmMin, bpmMax, distMin, distMax, luxMin, luxMax } = getConfig();

// Inicializa a UI com os limites configurados
if (bpmLimitsEl) bpmLimitsEl.textContent = `Ideal entre: ${bpmMin} e ${bpmMax} PPM`;
if (distanceLimitsEl) distanceLimitsEl.textContent = `Ideal entre: ${distMin} e ${distMax} cm`;
if (luxLimitsEl) luxLimitsEl.textContent = `Ideal entre: ${luxMin} e ${luxMax} lux`;

// Estado local
let blinkCount = 0;
let sessaoId = null;
let lastEyeState = true;
let cameraInstance = null;
let startTime = Date.now();
let monitorando = false; 

let iotUpdateInterval = null;

// ------------------- Lógica de Cartões (Reutilizável) -------------------

/**
 * Aplica os estilos de cor e a animação de "flash" ao card.
 * @param {HTMLElement} cardElement 
 * @param {string} situacao 'OK', 'AVISO', 'PERIGO'
 */
const aplicarEstiloCard = (cardElement, situacao) => {
    // 1. Remove classes de cor anteriores
    cardElement.classList.remove("card-ok", "card-warning", "card-danger", "flash-update");

    // 2. Adiciona a nova classe de cor
    if (situacao === "OK") {
        cardElement.classList.add("card-ok");
    } else if (situacao === "AVISO") {
        cardElement.classList.add("card-warning");
    } else if (situacao === "PERIGO") {
        cardElement.classList.add("card-danger");
    }

    // 3. Adiciona e remove a animação de flash para feedback visual
    cardElement.classList.add("flash-update");
    setTimeout(() => {
        cardElement.classList.remove("flash-update");
    }, 500);
};

/**
 * Avalia o parâmetro para determinar a situação (OK, AVISO, PERIGO).
 * @param {number|null} valor 
 * @param {number} min 
 * @param {number} max 
 * @returns {{situacao: string, msg: string}}
 */
const avaliarParametro = (valor, min, max, paramName) => {
    if (valor === null || valor === undefined) {
        return { situacao: "INDISPONÍVEL", msg: "Aguardando dados do sensor." };
    }
    
    if (valor >= min && valor <= max) {
        return { situacao: "OK", msg: "Parâmetro dentro dos limites ideais." };
    }
    
    if (valor < min) {
        if (paramName === 'Lux') return { situacao: "PERIGO", msg: "Ambiente muito escuro, ajuste a iluminação." };
        if (paramName === 'Distancia') return { situacao: "PERIGO", msg: "Muito perto da tela! Afaste-se." };
        if (paramName === 'BPM') return { situacao: "PERIGO", msg: "Piscou muito pouco, tente piscar mais!" };
    }
    
    // Se valor > max
    if (paramName === 'Lux') return { situacao: "AVISO", msg: "Ambiente muito iluminado, diminua a intensidade." };
    if (paramName === 'Distancia') return { situacao: "AVISO", msg: "Muito longe da tela! Aproxime-se." };
    if (paramName === 'BPM') return { situacao: "AVISO", msg: "Você está piscando demais, descanse!" };
    
    return { situacao: "OK", msg: "Parâmetro dentro dos limites ideais." }; // Default fallback
};


/**
 * Atualiza os cartões IoT (Distância e Lux) com base nos dados do ThingSpeak/Simulação.
 */
const updateIotCards = (proximidade, luminosidade) => {
    // 1. Processar Distância
    const distanciaAvaliacao = avaliarParametro(proximidade, distMin, distMax, 'Distancia');
    
    // 2. Atualizar UI da Distância
    distanceEl.textContent = proximidade !== null ? proximidade.toFixed(0) : "-";
    distanceMsg.textContent = distanciaAvaliacao.msg;
    aplicarEstiloCard(distanceCard, distanciaAvaliacao.situacao);

    // 3. Processar Luminosidade
    const luxAvaliacao = avaliarParametro(luminosidade, luxMin, luxMax, 'Lux');
    
    // 4. Atualizar UI da Luminosidade
    luxEl.textContent = luminosidade !== null ? luminosidade.toFixed(0) : "-";
    luxMsg.textContent = luxAvaliacao.msg;
    aplicarEstiloCard(luxCard, luxAvaliacao.situacao);

    // 5. Atualizar o estado global (necessário para o salvamento)
    monitoramentoState.atualizarDados({
        distancia_tela: proximidade,
        iluminacao_ambiente: luminosidade,
        situacao_distancia_tela: distanciaAvaliacao.situacao,
        situacao_iluminacao_ambiente: luxAvaliacao.situacao,
        sessao_id: sessaoId, // Garante que o estado tenha o sessaoId
    });
    
    // 6. Salva o estado completo para persistência local (cardState)
    try {
        saveCardState({
            bpm: parseInt(bpmEl.textContent) || 0,
            bpmMsg: bpmMsg.textContent,
            bpmClass: bpmCard.className,
            distance: proximidade,
            lux: luminosidade,
            distanceMsg: distanciaAvaliacao.msg,
            distanceClass: distanceCard.className,
            luxClass: luxCard.className,
            luxMsg: luxAvaliacao.msg,
        });
    } catch (err) {
        console.warn("Falha ao salvar card state local:", err);
    }
};

// ------------------- Função de fetch IoT (Polling) -------------------
const fetchIotData = async () => {
    try {
        let response = null;
        let lastError = null;
        let delay = RETRY_DELAY_MS;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

                response = await fetch("/monitoramento/dados-iot", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({}),
                    signal: controller.signal,
                });

                clearTimeout(timeoutId);

                if (response.ok) break;
                // Se a resposta não for OK, mas não for um erro de rede/timeout,
                // ainda tentamos o retry, mas capturamos o erro JSON mais abaixo.
            } catch (err) {
                lastError = err;
            }
            if (attempt < MAX_RETRIES - 1) {
                await new Promise((resolve) => setTimeout(resolve, delay));
                delay *= 2; // Implementação de backoff exponencial
            } else if (!response || !response.ok) {
                throw lastError || new Error("Falha na requisição IoT após retentativas.");
            }
        }

        const data = await response.json();

        if (!data.ok) {
            console.error("Resposta do backend não OK:", data.msg);
            mensagemErro(`Falha nos dados IoT: ${data.msg}`);
            // Em caso de falha no backend, garante que a UI mostre status de indisponível
            updateIotCards(null, null); 
            return false;
        }

        const proximidade = data.proximidade ?? null;
        const luminosidade = data.luminosidade ?? null;

        // Atualiza a interface e o estado interno com os novos dados
        updateIotCards(proximidade, luminosidade);

        return true;
    } catch (error) {
        console.error("Falha no fetch de dados IoT (final):", error);
        // Em caso de falha total, notifica o usuário e atualiza para indisponível
        if (monitorando) {
            mensagemErro("Falha crítica de comunicação IoT. Verifique o servidor.");
        }
        updateIotCards(null, null);
        return false;
    }
};

// ------------------- FaceMesh & EAR -------------------
const computeEAR = (landmarks, leftIndices, rightIndices) => {
  const euclidean = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const left = leftIndices.map((i) => landmarks[i]);
  const right = rightIndices.map((i) => landmarks[i]);
  // Fórmula EAR: (Ponto Vertical 1 - Ponto Vertical 2) + (Ponto Vertical 3 - Ponto Vertical 4) / (2 * Distância Horizontal)
  const leftEAR = (euclidean(left[1], left[5]) + euclidean(left[2], left[4])) / (2.0 * euclidean(left[0], left[3]));
  const rightEAR = (euclidean(right[1], right[5]) + euclidean(right[2], right[4])) / (2.0 * euclidean(right[0], right[3]));
  return (leftEAR + rightEAR) / 2.0;
};

const faceMesh = new FaceMesh({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
});
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

faceMesh.onResults(function onResults(results) {
  if (!monitorando || !results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0)
    return;

  const landmarks = results.multiFaceLandmarks[0];
  const LEFT_EYE = [33, 160, 158, 133, 153, 144]; // P1, P2, P3, P4, P5, P6
  const RIGHT_EYE = [362, 385, 387, 263, 373, 380];

  const ear = computeEAR(landmarks, LEFT_EYE, RIGHT_EYE);
  const EAR_THRESHOLD = 0.25; // Limiar de fechamento de olho
  const eyesOpen = ear > EAR_THRESHOLD;

  if (!eyesOpen && lastEyeState) {
    blinkCount++;
    if(blinkCountEl) blinkCountEl.textContent = blinkCount;
  }
  lastEyeState = eyesOpen;

  // --- CÁLCULO BPM ---
  const elapsedMinutes = (Date.now() - startTime) / 60000;
  const bpmValue = elapsedMinutes > 0 ? Math.round(blinkCount / elapsedMinutes) : 0;
  if(bpmEl) bpmEl.textContent = bpmValue;

  const bpmAvaliacao = avaliarParametro(bpmValue, bpmMin, bpmMax, 'BPM');
  
  if (bpmCard) aplicarEstiloCard(bpmCard, bpmAvaliacao.situacao);
  if (bpmMsg) bpmMsg.textContent = bpmAvaliacao.msg;

  // Atualiza o estado APENAS com o BPM
  monitoramentoState.atualizarDados({
    quantidade_piscadas: blinkCount,
    frequencia_piscadas: bpmValue,
    situacao_piscadas: bpmAvaliacao.situacao,
    cameraAtiva: monitorando,
    sessao_id: sessaoId,
  });
  
  // Salva estado visual local (preservando os dados IoT atuais do DOM)
  try {
      saveCardState({
          bpm: bpmValue,
          bpmMsg: bpmAvaliacao.msg,
          bpmClass: bpmCard.className,
          distance: parseInt(distanceEl.textContent) || null,
          lux: parseInt(luxEl.textContent) || null,
          distanceMsg: distanceMsg.textContent,
          distanceClass: distanceCard.className,
          luxClass: luxCard.className,
          luxMsg: luxMsg.textContent,
      });
  } catch (err) {
      console.warn("Falha ao salvar card state local (BPM update):", err);
  }
});

// ------------------- Controle de Câmera -------------------
const startCamera = async () => {
  if (monitorando) return;
  monitorando = true;
  blinkCount = 0;
  startTime = Date.now();
  if(blinkCountEl) blinkCountEl.textContent = 0;

  // 1. Inicia o Polling de IoT
  if (iotUpdateInterval) clearInterval(iotUpdateInterval);
  iotUpdateInterval = setInterval(fetchIotData, FETCH_INTERVAL_MS);

  try {
    // 2. Cria a Sessão no Backend
    const r = await fetch("/monitoramento/criar-sessao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        minimo_piscadas: bpmMin, maximo_piscadas: bpmMax,
        minima_distancia: distMin, maxima_distancia: distMax,
        minima_luminosidade: luxMin, maxima_luminosidade: luxMax,
      }),
    });
    const json = await r.json();
    if (!json.ok) throw new Error(json.msg || "Falha ao obter ID da sessão.");
    
    sessaoId = json.sessao_id;
    monitoramentoState.iniciar(sessaoId); // Passa o ID para o estado
    
    // 3. Inicia a UI e a Câmera
    cameraCard.classList.remove("hidden");
    startBtn.classList.add("hidden");
    stopBtn.classList.remove("hidden");

    cameraInstance = new Camera(videoElement, {
      onFrame: async () => { await faceMesh.send({ image: videoElement }); },
      width: 640, height: 480,
    });
    await cameraInstance.start();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    mensagemSucesso("Monitoramento Iniciado");

  } catch (err) {
    console.error("Erro ao iniciar:", err);
    mensagemErro(`Erro ao iniciar monitoramento: ${err.message}`);
    
    // 4. Limpeza em caso de falha de inicialização
    monitorando = false;
    if (iotUpdateInterval) {
        clearInterval(iotUpdateInterval);
        iotUpdateInterval = null;
    }
  }
};

const stopCamera = () => {
  if (!monitorando) return;
  monitorando = false;

  // 1. Para o polling IoT
  if (iotUpdateInterval) {
    clearInterval(iotUpdateInterval);
    iotUpdateInterval = null;
  }

  // 2. Para a lógica de estado
  monitoramentoState.parar();

  // 3. Para a Câmera
  if (cameraInstance) {
    cameraInstance.stop();
    cameraInstance = null;
  }

  // 4. Finaliza a sessão no Backend
  if (sessaoId) {
    fetch(`/monitoramento/finalizar-sessao/${sessaoId}`, { method: "POST" });
    sessaoId = null;
  }

  // 5. Atualiza a UI
  cameraCard.classList.add("hidden");
  startBtn.classList.remove("hidden");
  stopBtn.classList.add("hidden");
  if (typeof lucide !== 'undefined') lucide.createIcons();
  mensagemAtencao("Monitoramento Finalizado");
};

startBtn.addEventListener("click", startCamera);
stopBtn.addEventListener("click", stopCamera);

// ------------------- Buscador Inicial de Dados IoT -------------------
// Busca os últimos dados do ThingSpeak/Simulação ao carregar a página
fetchIotData(); 
// --------------------------------------------------------------------


// Limpeza ao sair
window.addEventListener("beforeunload", () => {
  if (iotUpdateInterval) clearInterval(iotUpdateInterval);
  if (monitorando && sessaoId) {
      fetch(`/monitoramento/finalizar-sessao/${sessaoId}`, { method: "POST" });
  }
});

// Envio final (export)
/**
 * Função chamada periodicamente (pelo monitoramentoState) para salvar o estado.
 * Esta função agora busca os dados completos no monitoramentoState.
 */
export const enviarMonitoramento = async () => {
    // 1. Pega o estado ATUAL completo, que inclui BPM, Distância e Lux
    const estadoAtual = monitoramentoState.getCurrentState();

    if (!estadoAtual.sessaoId) {
        console.error("Tentativa de salvar sem ID de sessão.");
        return;
    }

    // 2. Monta o payload completo
    const dados = {
        sessao_id: estadoAtual.sessaoId,
        
        // Dados da Câmera (BPM)
        quantidade_piscadas: estadoAtual.piscadas.quantidade,
        frequencia_piscadas: estadoAtual.piscadas.bpm,
        situacao_piscadas: estadoAtual.piscadas.situacao,
        
        // Dados IoT (Distância e Lux)
        distancia_tela: estadoAtual.distancia.valor, 
        situacao_distancia_tela: estadoAtual.distancia.situacao,
        iluminacao_ambiente: estadoAtual.lux.valor,
        situacao_iluminacao_ambiente: estadoAtual.lux.situacao,
    };
    
    try {
        const response = await fetch("/monitoramento/salvar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados),
        });
        const json = await response.json();
        if (!json.ok) mensagemErro(json.msg || "Erro ao salvar o registro.");
        // Removi o 'mensagemSucesso' aqui para evitar spam de toast a cada 30s.
        // O console.log de sucesso pode ser mantido para depuração.
    } catch (error) {
        console.error("Falha na comunicação ao salvar monitoramento:", error);
    }
};