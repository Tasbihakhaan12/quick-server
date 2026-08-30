import { onAuth, logout, DEMO_MODE } from "./store.js";

/* ---------------- Theme ---------------- */
export function initTheme() {
  const saved = localStorage.getItem("qs_theme") || "dahlia";
  document.documentElement.setAttribute("data-theme", saved);
  document.querySelectorAll("[data-theme-btn]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.themeBtn === saved);
    btn.addEventListener("click", () => {
      document.documentElement.setAttribute("data-theme", btn.dataset.themeBtn);
      localStorage.setItem("qs_theme", btn.dataset.themeBtn);
      document.querySelectorAll("[data-theme-btn]").forEach(b => b.classList.toggle("active", b === btn));
    });
  });
}

/* ---------------- Toast ---------------- */
let toastEl;
export function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

/* ---------------- Nav auth state ---------------- */
export function initNav() {
  const authSlot = document.getElementById("navAuthSlot");
  if (!authSlot) return;
  onAuth((user) => {
    if (!user) {
      authSlot.innerHTML = `
        <a href="login.html" class="btn btn-ghost btn-sm">Log in</a>
        <a href="signup.html" class="btn btn-primary btn-sm">Sign up</a>`;
      return;
    }
    const dashUrl = user.role === "provider" ? "provider-dashboard.html" : "customer-dashboard.html";
    authSlot.innerHTML = `
      <a href="${dashUrl}" class="btn btn-ghost btn-sm">Hi, ${escapeHtml(user.name?.split(" ")[0] || "there")}</a>
      <button class="btn btn-primary btn-sm" id="navLogoutBtn">Log out</button>`;
    document.getElementById("navLogoutBtn").addEventListener("click", async () => {
      await logout();
      toast("Logged out");
      setTimeout(() => (window.location.href = "index.html"), 500);
    });
  });
}

// Redirects to login if not authenticated, or to home if wrong role.
// Resolves with the user object once allowed.
export function requireRole(role) {
  return new Promise((resolve) => {
    onAuth((user) => {
      if (!user) { window.location.href = "login.html"; return; }
      if (user.role !== role) { window.location.href = "index.html"; return; }
      resolve(user);
    });
  });
}

/* ---------------- Small helpers ---------------- */
export function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function formatDate(d) {
  try { return new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  catch { return d; }
}

export function statusLabel(status) {
  return { pending: "Pending", accepted: "Accepted", in_progress: "In Progress", completed: "Completed", rejected: "Rejected" }[status] || status;
}

export function starString(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

if (DEMO_MODE) {
  window.addEventListener("DOMContentLoaded", () => {
    const badge = document.createElement("div");
    badge.textContent = "Demo mode — using local storage. Add your Firebase keys in js/firebase-config.js to go live.";
    badge.style.cssText = "background:#F2C4CE;color:#201F23;text-align:center;font-size:.72rem;padding:6px 12px;font-family:monospace;";
    document.body.prepend(badge);
  });
}
