/* Compartilhamento de tela voluntário — prévia local, sem envio à IA nesta etapa. */
(() => {
  "use strict";

  const startButton = document.getElementById("screenShareStart");
  const stopButton = document.getElementById("screenShareStop");
  const status = document.getElementById("screenShareStatus");
  const previewWrap = document.getElementById("screenSharePreviewWrap");
  const preview = document.getElementById("screenSharePreview");
  if (!startButton || !stopButton || !status || !previewWrap || !preview) return;

  let activeStream = null;

  function stopSharing(message) {
    if (activeStream) {
      activeStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (_) {}
      });
      activeStream = null;
    }
    preview.pause();
    preview.srcObject = null;
    previewWrap.hidden = true;
    startButton.disabled = false;
    stopButton.disabled = true;
    status.textContent = message || "Compartilhamento encerrado. Nenhuma gravação foi criada.";
  }

  startButton.addEventListener("click", async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== "function") {
      status.textContent = "Compartilhamento indisponível nesta plataforma ou contexto. Use um navegador compatível; nenhum acesso foi iniciado.";
      return;
    }

    startButton.disabled = true;
    status.textContent = "Escolha voluntariamente uma aba, janela ou tela no seletor do sistema. Você pode cancelar.";
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 15, max: 30 } },
        audio: false
      });
      const videoTrack = stream.getVideoTracks()[0];
      if (!videoTrack) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error("O seletor não forneceu uma faixa de vídeo.");
      }

      activeStream = stream;
      preview.srcObject = stream;
      previewWrap.hidden = false;
      stopButton.disabled = false;
      status.textContent = "Compartilhamento ativo neste aparelho. Prévia local: a tela ainda NÃO é enviada à IA nem gravada nesta versão.";
      videoTrack.addEventListener("ended", () => {
        stopSharing("Compartilhamento encerrado pelo seletor do sistema.");
      }, { once: true });
      try { await preview.play(); } catch (_) {
        status.textContent += " A prévia pode exigir iniciar a reprodução no dispositivo.";
      }
    } catch (error) {
      if (activeStream) stopSharing();
      startButton.disabled = false;
      if (error && error.name === "NotAllowedError") {
        status.textContent = "Compartilhamento cancelado ou permissão negada. Nenhuma captura continua ativa.";
      } else if (error && error.name === "NotFoundError") {
        status.textContent = "Nenhuma tela ou janela disponível foi selecionada.";
      } else if (error && error.name === "NotReadableError") {
        status.textContent = "O sistema não conseguiu disponibilizar a tela. Verifique permissões e tente novamente.";
      } else {
        status.textContent = "Não foi possível iniciar o compartilhamento nesta plataforma. Nenhuma captura continua ativa.";
      }
    }
  });

  stopButton.addEventListener("click", () => {
    stopSharing("Compartilhamento encerrado por você. As faixas de captura foram interrompidas.");
  });

  window.addEventListener("pagehide", () => stopSharing("Compartilhamento encerrado ao sair da página."));
})();
