const showToast = (mensagem, tipo = "info", duracao = 3000) => {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.textContent = mensagem;
  toast.className = `toast ${tipo}`;

  toast.style.opacity = 0;
  toast.style.transform = "translateY(-20px)";
  toast.style.transition = "all 0.3s ease";

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = 0.95;
    toast.style.transform = "translateY(0)";
  });

  setTimeout(() => {
    toast.style.opacity = 0;
    toast.style.transform = "translateY(-20px)";
    toast.addEventListener("transitionend", () => toast.remove());
  }, duracao);
};

export default showToast;
