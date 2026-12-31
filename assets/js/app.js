const API_BASE = "/api";
const $ = (selector) => document.querySelector(selector);

function log(message) {
  const area = $("#activity-log");
  const time = new Date().toLocaleTimeString("fr-FR");
  area.innerHTML = "";
  const line = document.createElement("p");
  line.textContent = `${time} — ${message}`;
  area.appendChild(line);
}

function getBackendUrl() {
  return (localStorage.getItem("bika_backend_url") || "").replace(/\/+$/, "");
}

async function checkBackend() {
  const base = getBackendUrl();
  const label = $("#connection-label");
  const stat = $("#stat-backend");
  const note = $("#stat-backend-note");
  if (!base) {
    label.textContent = "Backend non configuré";
    stat.textContent = "Inactif";
    note.textContent = "Ajoutez l’adresse dans Configuration API";
    return;
  }
  try {
    const response = await fetch(`${base}/api/health`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    label.textContent = "Backend accessible";
    stat.textContent = "En ligne";
    note.textContent = data.message || "Réponse reçue";
    $(".status-dot").style.background = "var(--accent)";
    log("Backend Cloudflare accessible.");
  } catch (error) {
    label.textContent = "Backend inaccessible";
    stat.textContent = "Hors ligne";
    note.textContent = "Vérifiez l’URL et le déploiement";
    log("Échec de la vérification du backend.");
  }
}

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    $(`#view-${button.dataset.view}`).classList.add("active");
    $("#page-title").textContent = button.querySelector("span").textContent;
  });
});

$("#save-backend-btn").addEventListener("click", () => {
  const value = $("#backend-url").value.trim().replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9.-]+(?:\/.*)?$/i.test(value)) {
    $("#settings-message").textContent = "Saisissez une URL HTTPS valide.";
    return;
  }
  localStorage.setItem("bika_backend_url", value);
  $("#settings-message").textContent = "Adresse enregistrée sur cet appareil.";
  checkBackend();
});

$("#refresh-btn").addEventListener("click", checkBackend);
$("#load-orders-btn").addEventListener("click", () => {
  $("#orders-result").textContent = "L’appel getOrders sera activé après confirmation du format officiel des requêtes et réponses PR Social.";
});

const savedUrl = getBackendUrl();
if (savedUrl) $("#backend-url").value = savedUrl;
checkBackend();