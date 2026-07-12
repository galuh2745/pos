// Dashboard renderer consumes dashboard, transaction, menu, and outlet JSON.
document.addEventListener("DOMContentLoaded", async () => {
  const dashboardRoot = POSApp.$("#dashboard-root");
  if (!dashboardRoot) return;

  POSApp.fillSkeleton(dashboardRoot, 4);

  const [dashboard, transactions, menus, outlets] = await Promise.all([
    POSApp.fetchJson("assets/json/dashboard.json"),
    POSApp.fetchJson("assets/json/transactions.json"),
    POSApp.fetchJson("assets/json/menus.json"),
    POSApp.fetchJson("assets/json/outlets.json")
  ]);

  const page = document.body.dataset.page;
  if (page === "dashboard-owner") renderOwner(dashboardRoot, dashboard, transactions, menus, outlets);
  if (page === "dashboard-kasir") renderCashier(dashboardRoot, dashboard, transactions);
});

function metricCard(label, value, iconName, tone = "") {
  return `
    <article class="metric-card ${tone}">
      <div class="metric-icon">${POSApp.icon(iconName, 20)}</div>
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `;
}

function renderOwner(root, dashboard, transactions, menus, outlets) {
  const maxSales = Math.max(...dashboard.dailySales.map((item) => item.total));
  root.innerHTML = `
    <section class="metric-grid">
      ${metricCard("Total Penjualan Hari Ini", POSApp.formatCurrency(dashboard.todaySales), "wallet", "tone-red")}
      ${metricCard("Total Transaksi Hari Ini", dashboard.todayTransactions, "receipt", "tone-yellow")}
      ${metricCard("Total Menu Terjual", dashboard.todayMenusSold, "shopping", "tone-green")}
      ${metricCard("Outlet Aktif", dashboard.activeOutlets, "layout", "tone-blue")}
    </section>

    <section class="content-grid two-column">
      <article class="panel">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Analytics</p>
            <h2>Chart Penjualan Harian</h2>
          </div>
          <span class="badge success">Live Dummy</span>
        </div>
        <div class="bar-chart">
          ${dashboard.dailySales.map((item) => `
            <div class="bar-item">
              <div class="bar-track"><span style="height:${Math.max(18, (item.total / maxSales) * 100)}%"></span></div>
              <small>${item.day}</small>
            </div>
          `).join("")}
        </div>
      </article>

      <article class="panel">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Activity</p>
            <h2>Recent Activity</h2>
          </div>
        </div>
        <div class="activity-list">
          ${dashboard.recentActivities.map((item) => `<div class="activity-item"><span></span><p>${item}</p></div>`).join("")}
        </div>
      </article>
    </section>

    <section class="content-grid two-column">
      <article class="panel">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Transactions</p>
            <h2>Recent Transaction</h2>
          </div>
          <a class="text-link" href="transaction-history.html">Lihat semua</a>
        </div>
        <div class="mini-table">
          ${transactions.slice(-6).reverse().map((trx) => `
            <div class="mini-row">
              <strong>${trx.invoice}</strong>
              <span>${trx.cashier}</span>
              <b>${POSApp.formatCurrency(trx.total)}</b>
            </div>
          `).join("")}
        </div>
      </article>

      <article class="panel">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Master Menu</p>
            <h2>Ringkasan Menu Owner</h2>
          </div>
          <a class="button secondary small" href="master-menu.html">${POSApp.icon("box")} Kelola Menu</a>
        </div>
        <div class="owner-summary">
          <div><strong>${menus.length}</strong><span>Total Menu</span></div>
          <div><strong>${outlets.length}</strong><span>Outlet</span></div>
          <div><strong>${menus.filter((menu) => menu.status === "Aktif").length}</strong><span>Menu Aktif</span></div>
        </div>
      </article>
    </section>
  `;
}

function renderCashier(root, dashboard, transactions) {
  root.innerHTML = `
    <section class="metric-grid cashier-metrics">
      ${metricCard("Total Penjualan Hari Ini", POSApp.formatCurrency(dashboard.todaySales), "wallet", "tone-red")}
      ${metricCard("Jumlah Transaksi", dashboard.todayTransactions, "receipt", "tone-yellow")}
    </section>

    <section class="cashier-shortcuts">
      <a class="shortcut-card primary-shortcut" href="pos.html">
        <span>${POSApp.icon("shopping", 24)}</span>
        <strong>Buat Transaksi Baru</strong>
        <small>Masuk ke layar kasir dan mulai order pelanggan.</small>
      </a>
      <a class="shortcut-card" href="transaction-history.html">
        <span>${POSApp.icon("history", 24)}</span>
        <strong>Lihat Riwayat</strong>
        <small>Cek invoice, metode bayar, dan cetak ulang struk.</small>
      </a>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Shift Hari Ini</p>
          <h2>Transaksi Terbaru</h2>
        </div>
      </div>
      <div class="mini-table">
        ${transactions.slice(-8).reverse().map((trx) => `
          <div class="mini-row">
            <strong>${trx.invoice}</strong>
            <span>${trx.payment}</span>
            <b>${POSApp.formatCurrency(trx.total)}</b>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}
