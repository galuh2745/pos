// POS page behavior: menu filtering, live cart, totals, and dummy checkout.
document.addEventListener("DOMContentLoaded", async () => {
  const menuGrid = POSApp.$("#menu-grid");
  if (!menuGrid) return;

  const categoryFilter = POSApp.$("#category-filter");
  const searchInput = POSApp.$("#menu-search");
  const [menus, categories, outlets] = await Promise.all([
    POSApp.fetchJson("assets/json/menus.json"),
    POSApp.fetchJson("assets/json/categories.json"),
    POSApp.fetchJson("assets/json/outlets.json")
  ]);

  const state = {
    menus,
    categories,
    outlets,
    query: "",
    categoryId: "all",
    cart: JSON.parse(localStorage.getItem("bj-pos-cart") || "[]"),
    payment: "Cash"
  };

  renderCategories(categoryFilter, state);
  renderMenus(menuGrid, state);
  renderCart(state);

  searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.toLowerCase();
    renderMenus(menuGrid, state);
  });

  categoryFilter.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.categoryId = button.dataset.category;
    POSApp.$$("[data-category]", categoryFilter).forEach((item) => item.classList.toggle("active", item === button));
    renderMenus(menuGrid, state);
  });

  menuGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-menu]");
    const minusButton = event.target.closest("[data-minus-menu]");
    if (!addButton && !minusButton) return;
    const id = Number((addButton || minusButton).dataset.addMenu || (addButton || minusButton).dataset.minusMenu);
    if (addButton) addToCart(state, id);
    if (minusButton) changeCartQty(state, id, -1);
    renderMenus(menuGrid, state);
    renderCart(state);
  });

  POSApp.$("#cart-panel").addEventListener("click", (event) => {
    const action = event.target.closest("[data-cart-action]");
    if (!action) return;
    const id = Number(action.dataset.id);
    if (action.dataset.cartAction === "plus") changeCartQty(state, id, 1);
    if (action.dataset.cartAction === "minus") changeCartQty(state, id, -1);
    if (action.dataset.cartAction === "delete") removeFromCart(state, id);
    renderMenus(menuGrid, state);
    renderCart(state);
  });

  POSApp.$("#payment-method").addEventListener("change", (event) => {
    state.payment = event.target.value;
    renderCart(state);
  });

  POSApp.$("#pay-button").addEventListener("click", () => checkout(state, "pay"));
  POSApp.$("#print-button").addEventListener("click", () => checkout(state, "print"));
  POSApp.$("#cancel-button").addEventListener("click", () => {
    state.cart = [];
    persistCart(state);
    renderMenus(menuGrid, state);
    renderCart(state);
    POSApp.toast("Cart dikosongkan.");
  });
});

function renderCategories(target, state) {
  target.innerHTML = `
    <button class="filter-chip active" type="button" data-category="all">Semua</button>
    ${state.categories.map((category) => `
      <button class="filter-chip" type="button" data-category="${category.id}">${category.name}</button>
    `).join("")}
  `;
}

function renderMenus(target, state) {
  const filtered = state.menus.filter((menu) => {
    const matchesCategory = state.categoryId === "all" || String(menu.categoryId) === state.categoryId;
    const matchesQuery = menu.name.toLowerCase().includes(state.query) || menu.category.toLowerCase().includes(state.query);
    return matchesCategory && matchesQuery;
  });

  target.innerHTML = filtered.map((menu) => {
    const cartItem = state.cart.find((item) => item.id === menu.id);
    const qty = cartItem ? cartItem.qty : 0;
    return `
      <article class="menu-card">
        <img src="${menu.image}" alt="${menu.name}">
        <div class="menu-card-body">
          <span class="menu-category">${menu.category}</span>
          <h3>${menu.name}</h3>
          <div class="menu-card-footer">
            <strong>${POSApp.formatCurrency(menu.price)}</strong>
            <div class="qty-control">
              <button class="icon-button" type="button" data-minus-menu="${menu.id}" aria-label="Kurangi ${menu.name}">${POSApp.icon("minus")}</button>
              <span>${qty}</span>
              <button class="icon-button primary" type="button" data-add-menu="${menu.id}" aria-label="Tambah ${menu.name}">${POSApp.icon("plus")}</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("") || '<div class="empty-state">Menu tidak ditemukan.</div>';
}

function addToCart(state, id) {
  const menu = state.menus.find((item) => item.id === id);
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ ...menu, qty: 1, note: "" });
  persistCart(state);
  POSApp.toast(`${menu.name} masuk cart.`);
}

function changeCartQty(state, id, delta) {
  const item = state.cart.find((cartItem) => cartItem.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(state, id);
  persistCart(state);
}

function removeFromCart(state, id) {
  state.cart = state.cart.filter((item) => item.id !== id);
  persistCart(state);
}

function persistCart(state) {
  localStorage.setItem("bj-pos-cart", JSON.stringify(state.cart));
}

function totals(state) {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.1);
  const discount = subtotal >= 100000 ? 5000 : 0;
  return {
    subtotal,
    tax,
    discount,
    grandTotal: subtotal + tax - discount
  };
}

function renderCart(state) {
  const cartList = POSApp.$("#cart-list");
  const summary = POSApp.$("#cart-summary");
  const total = totals(state);

  cartList.innerHTML = state.cart.map((item) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-main">
        <div>
          <strong>${item.name}</strong>
          <span>${item.qty} x ${POSApp.formatCurrency(item.price)}</span>
        </div>
        <label>
          Catatan
          <input type="text" value="${item.note || ""}" placeholder="Contoh: saus dipisah" data-note="${item.id}">
        </label>
      </div>
      <div class="cart-item-actions">
        <button class="icon-button" type="button" data-cart-action="plus" data-id="${item.id}" aria-label="Tambah">${POSApp.icon("plus")}</button>
        <button class="icon-button" type="button" data-cart-action="minus" data-id="${item.id}" aria-label="Kurangi">${POSApp.icon("minus")}</button>
        <button class="icon-button danger" type="button" data-cart-action="delete" data-id="${item.id}" aria-label="Hapus">${POSApp.icon("trash")}</button>
      </div>
    </article>
  `).join("") || `
    <div class="cart-empty">
      <span>${POSApp.icon("shopping", 34)}</span>
      <strong>Cart masih kosong</strong>
      <p>Pilih menu dari area tengah untuk mulai transaksi.</p>
    </div>
  `;

  POSApp.$$("[data-note]", cartList).forEach((input) => {
    input.addEventListener("input", (event) => {
      const item = state.cart.find((cartItem) => cartItem.id === Number(event.target.dataset.note));
      if (item) {
        item.note = event.target.value;
        persistCart(state);
      }
    });
  });

  summary.innerHTML = `
    <div><span>Subtotal</span><strong>${POSApp.formatCurrency(total.subtotal)}</strong></div>
    <div><span>Pajak 10%</span><strong>${POSApp.formatCurrency(total.tax)}</strong></div>
    <div><span>Diskon</span><strong>-${POSApp.formatCurrency(total.discount)}</strong></div>
    <div class="grand-total"><span>Grand Total</span><strong>${POSApp.formatCurrency(total.grandTotal)}</strong></div>
  `;
}

function checkout(state) {
  if (!state.cart.length) {
    POSApp.toast("Tambahkan produk ke cart terlebih dahulu.", "error");
    return;
  }
  const user = POSApp.getCurrentUser();
  const outlet = state.outlets.find((item) => item.id === user.outletId) || state.outlets[0];
  const total = totals(state);
  const now = new Date();
  const invoice = `INV-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
  const receipt = {
    invoice,
    date: now.toLocaleString("id-ID"),
    cashier: user.name,
    outlet: outlet.name,
    payment: state.payment,
    items: state.cart.map((item) => ({ name: item.name, qty: item.qty, price: item.price, note: item.note })),
    ...total
  };

  localStorage.setItem("bj-pos-last-receipt", JSON.stringify(receipt));
  state.cart = [];
  persistCart(state);

  POSApp.modal({
    title: "Transaksi Berhasil",
    body: `<p>Invoice <strong>${invoice}</strong> siap dicetak.</p><p class="modal-total">${POSApp.formatCurrency(total.grandTotal)}</p>`
  });
  setTimeout(() => {
    window.location.href = "print-receipt.html";
  }, 1100);
}
