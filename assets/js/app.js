// Shared helpers for the POS prototype. Kept framework-free so it can be migrated later.
const POSApp = (() => {
  const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  });

  const iconPaths = {
    layout: '<rect x="3" y="3" width="7" height="9" rx="1.5"></rect><rect x="14" y="3" width="7" height="5" rx="1.5"></rect><rect x="14" y="12" width="7" height="9" rx="1.5"></rect><rect x="3" y="16" width="7" height="5" rx="1.5"></rect>',
    receipt: '<path d="M4 2v20l2-1.5L8 22l2-1.5L12 22l2-1.5L16 22l2-1.5L20 22V2Z"></path><path d="M8 7h8"></path><path d="M8 11h8"></path><path d="M8 15h5"></path>',
    shopping: '<circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.1 2.1h2l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6l1.5-7.7H5.1"></path>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 3v6h6"></path><path d="M12 7v5l4 2"></path>',
    logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="m16 17 5-5-5-5"></path><path d="M21 12H9"></path>',
    plus: '<path d="M12 5v14"></path><path d="M5 12h14"></path>',
    minus: '<path d="M5 12h14"></path>',
    trash: '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path>',
    search: '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>',
    printer: '<path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><path d="M6 14h12v8H6z"></path>',
    user: '<path d="M19 21a7 7 0 0 0-14 0"></path><circle cx="12" cy="7" r="4"></circle>',
    menu: '<path d="M4 12h16"></path><path d="M4 6h16"></path><path d="M4 18h16"></path>',
    wallet: '<path d="M20 7H5a2 2 0 0 0 0 4h15v8H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13v4"></path><path d="M16 13h4"></path>',
    chart: '<path d="M3 3v18h18"></path><rect x="7" y="11" width="3" height="6" rx="1"></rect><rect x="12" y="7" width="3" height="10" rx="1"></rect><rect x="17" y="4" width="3" height="13" rx="1"></rect>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path>',
    arrowLeft: '<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle>'
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  async function fetchJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Gagal membaca ${path}`);
    return response.json();
  }

  function formatCurrency(value) {
    return rupiah.format(Number(value || 0));
  }

  function icon(name, size = 18) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || ""}</svg>`;
  }

  function getCurrentUser() {
    const stored = localStorage.getItem("bj-pos-user");
    if (stored) return JSON.parse(stored);

    const role = document.body.dataset.role || "Owner";
    return {
      id: role === "Kasir" ? 2 : 1,
      name: role === "Kasir" ? "Raka Saputra" : "Nadia Putri",
      username: role.toLowerCase(),
      role,
      outletId: 1
    };
  }

  function setCurrentUser(user) {
    localStorage.setItem("bj-pos-user", JSON.stringify(user));
  }

  function logout() {
    localStorage.removeItem("bj-pos-user");
    toast("Anda berhasil logout.");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 500);
  }

  function sidebarItems(role) {
    const ownerItems = [
      ["Dashboard", "dashboard-owner.html", "layout", "dashboard-owner"],
      ["POS", "pos.html", "shopping", "pos"],
      ["Riwayat", "transaction-history.html", "history", "transaction-history"],
      ["Master Menu", "master-menu.html", "box", "master-menu"]
    ];
    const cashierItems = [
      ["Dashboard", "dashboard-kasir.html", "layout", "dashboard-kasir"],
      ["POS", "pos.html", "shopping", "pos"],
      ["Riwayat", "transaction-history.html", "history", "transaction-history"]
    ];
    return role === "Owner" ? ownerItems : cashierItems;
  }

  function renderSidebar() {
    const target = $("#sidebar");
    if (!target) return;
    const user = getCurrentUser();
    const page = document.body.dataset.page;
    const items = sidebarItems(user.role);

    target.innerHTML = `
      <aside class="sidebar">
        <a class="brand" href="${user.role === "Owner" ? "dashboard-owner.html" : "dashboard-kasir.html"}">
          <span class="brand-mark">BJ</span>
          <span>
            <strong>BJ D'CELUP</strong>
            <small>Chicken POS</small>
          </span>
        </a>
        <nav class="sidebar-nav">
          ${items.map(([label, href, iconName, key]) => `
            <a class="nav-link ${page === key ? "active" : ""}" href="${href}">
              ${icon(iconName)}
              <span>${label}</span>
            </a>
          `).join("")}
        </nav>
        <button class="nav-link logout-link" type="button" data-logout>
          ${icon("logOut")}
          <span>Logout</span>
        </button>
      </aside>
    `;
    $("[data-logout]", target).addEventListener("click", logout);
  }

  function renderTopbar() {
    const target = $("#topbar");
    if (!target) return;
    const user = getCurrentUser();
    const title = target.dataset.title || "Dashboard";
    const subtitle = target.dataset.subtitle || "Kelola operasional outlet hari ini";

    target.innerHTML = `
      <div>
        <p class="eyebrow">BJ D'CELUP CHICKEN</p>
        <h1>${title}</h1>
        <span>${subtitle}</span>
      </div>
      <div class="topbar-user">
        <div class="avatar">${user.name.split(" ").map((name) => name[0]).slice(0, 2).join("")}</div>
        <div>
          <strong>${user.name}</strong>
          <small>${user.role}</small>
        </div>
      </div>
    `;
  }

  function toast(message, type = "success") {
    let holder = $("#toast-holder");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "toast-holder";
      holder.className = "toast-holder";
      document.body.appendChild(holder);
    }
    const item = document.createElement("div");
    item.className = `toast toast-${type}`;
    item.textContent = message;
    holder.appendChild(item);
    setTimeout(() => item.classList.add("show"), 20);
    setTimeout(() => {
      item.classList.remove("show");
      item.addEventListener("transitionend", () => item.remove(), { once: true });
    }, 3000);
  }

  function modal({ title, body, actions = "" }) {
    const existing = $("#app-modal");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "app-modal";
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="icon-button ghost" type="button" data-modal-close aria-label="Tutup">x</button>
        </div>
        <div class="modal-body">${body}</div>
        ${actions ? `<div class="modal-actions">${actions}</div>` : ""}
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay || event.target.matches("[data-modal-close]")) overlay.remove();
    });
    return overlay;
  }

  function fillSkeleton(target, count = 6) {
    target.innerHTML = Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    renderTopbar();
  });

  return {
    $,
    $$,
    fetchJson,
    formatCurrency,
    icon,
    getCurrentUser,
    setCurrentUser,
    logout,
    toast,
    modal,
    fillSkeleton
  };
})();
