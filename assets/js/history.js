// Transaction history table with client-side filters and receipt reprint.
document.addEventListener("DOMContentLoaded", async () => {
  const table = POSApp.$("#transaction-table");
  if (!table) return;

  const [transactions, outlets] = await Promise.all([
    POSApp.fetchJson("assets/json/transactions.json"),
    POSApp.fetchJson("assets/json/outlets.json")
  ]);
  const filters = {
    date: "",
    outlet: "all",
    cashier: "all",
    search: ""
  };

  POSApp.$("#filter-outlet").innerHTML = '<option value="all">Semua Outlet</option>' + outlets.map((outlet) => `<option>${outlet.name}</option>`).join("");
  POSApp.$$("#history-filters input, #history-filters select").forEach((input) => {
    input.addEventListener("input", () => {
      filters.date = POSApp.$("#filter-date").value;
      filters.outlet = POSApp.$("#filter-outlet").value;
      filters.cashier = POSApp.$("#filter-cashier").value;
      filters.search = POSApp.$("#filter-search").value.toLowerCase();
      renderHistory(table, transactions, filters);
    });
  });

  table.addEventListener("click", (event) => {
    const detail = event.target.closest("[data-detail]");
    const print = event.target.closest("[data-print]");
    if (!detail && !print) return;
    const invoice = (detail || print).dataset.detail || (detail || print).dataset.print;
    const transaction = transactions.find((item) => item.invoice === invoice);
    if (detail) showTransactionDetail(transaction);
    if (print) {
      const subtotal = transaction.items.reduce((sum, item) => sum + item.qty * item.price, 0);
      localStorage.setItem("bj-pos-last-receipt", JSON.stringify({
        invoice: transaction.invoice,
        date: transaction.date,
        cashier: transaction.cashier,
        outlet: transaction.outlet,
        payment: transaction.payment,
        items: transaction.items,
        subtotal,
        tax: Math.round(subtotal * 0.1),
        discount: subtotal >= 100000 ? 5000 : 0,
        grandTotal: transaction.total
      }));
      window.location.href = "print-receipt.html";
    }
  });

  renderHistory(table, transactions, filters);
});

function renderHistory(table, transactions, filters) {
  const rows = transactions.filter((trx) => {
    const dateOnly = trx.date.slice(0, 10);
    return (!filters.date || dateOnly === filters.date)
      && (filters.outlet === "all" || trx.outlet === filters.outlet)
      && (filters.cashier === "all" || trx.cashier === filters.cashier)
      && (!filters.search || trx.invoice.toLowerCase().includes(filters.search));
  });

  table.innerHTML = `
    <thead>
      <tr>
        <th>Invoice</th>
        <th>Tanggal</th>
        <th>Kasir</th>
        <th>Outlet</th>
        <th>Metode</th>
        <th>Total</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map((trx) => `
        <tr>
          <td><strong>${trx.invoice}</strong></td>
          <td>${trx.date}</td>
          <td>${trx.cashier}</td>
          <td>${trx.outlet}</td>
          <td>${trx.payment}</td>
          <td>${POSApp.formatCurrency(trx.total)}</td>
          <td><span class="badge success">${trx.status}</span></td>
          <td>
            <div class="table-actions">
              <button class="icon-button" type="button" data-detail="${trx.invoice}" title="Detail">${POSApp.icon("eye")}</button>
              <button class="icon-button primary" type="button" data-print="${trx.invoice}" title="Print ulang">${POSApp.icon("printer")}</button>
            </div>
          </td>
        </tr>
      `).join("")}
    </tbody>
  `;
}

function showTransactionDetail(transaction) {
  POSApp.modal({
    title: transaction.invoice,
    body: `
      <div class="receipt-lines">
        ${transaction.items.map((item) => `
          <div>
            <span>${item.qty} x ${item.name}</span>
            <strong>${POSApp.formatCurrency(item.qty * item.price)}</strong>
          </div>
        `).join("")}
      </div>
      <div class="modal-total">${POSApp.formatCurrency(transaction.total)}</div>
    `
  });
}
