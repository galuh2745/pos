// Receipt preview uses the latest POS checkout or reprint data from localStorage.
document.addEventListener("DOMContentLoaded", () => {
  const root = POSApp.$("#receipt-preview");
  if (!root) return;

  const receipt = JSON.parse(localStorage.getItem("bj-pos-last-receipt") || "null") || {
    invoice: "INV-DEMO-000",
    date: new Date().toLocaleString("id-ID"),
    cashier: "Raka Saputra",
    outlet: "Outlet Bandar Lampung",
    payment: "Cash",
    subtotal: 64000,
    tax: 6400,
    discount: 0,
    grandTotal: 70400,
    items: [
      { name: "Chicken Celup Original", qty: 2, price: 17000 },
      { name: "Lemon Tea", qty: 2, price: 9000 },
      { name: "French Fries", qty: 1, price: 12000 }
    ]
  };

  root.innerHTML = `
    <section class="receipt-paper">
      <div class="receipt-brand">
        <div class="brand-mark">BJ</div>
        <h2>BJ D'CELUP CHICKEN</h2>
        <p>${receipt.outlet}</p>
      </div>
      <div class="receipt-meta">
        <div><span>Invoice</span><strong>${receipt.invoice}</strong></div>
        <div><span>Tanggal</span><strong>${receipt.date}</strong></div>
        <div><span>Kasir</span><strong>${receipt.cashier}</strong></div>
        <div><span>Metode</span><strong>${receipt.payment}</strong></div>
      </div>
      <div class="receipt-lines">
        ${receipt.items.map((item) => `
          <div>
            <span>${item.qty} x ${item.name}</span>
            <strong>${POSApp.formatCurrency(item.qty * item.price)}</strong>
          </div>
          ${item.note ? `<small>Catatan: ${item.note}</small>` : ""}
        `).join("")}
      </div>
      <div class="receipt-total">
        <div><span>Subtotal</span><strong>${POSApp.formatCurrency(receipt.subtotal)}</strong></div>
        <div><span>Pajak</span><strong>${POSApp.formatCurrency(receipt.tax)}</strong></div>
        <div><span>Diskon</span><strong>-${POSApp.formatCurrency(receipt.discount)}</strong></div>
        <div><span>Grand Total</span><strong>${POSApp.formatCurrency(receipt.grandTotal)}</strong></div>
      </div>
      <p class="receipt-footer">Terima kasih sudah berbelanja.</p>
    </section>
  `;

  POSApp.$("#print-receipt").addEventListener("click", () => window.print());
  POSApp.$("#back-receipt").addEventListener("click", () => {
    window.location.href = "pos.html";
  });
});
