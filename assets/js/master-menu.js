// Owner-only master menu table. Actions are presentation-only dummy controls.
document.addEventListener("DOMContentLoaded", async () => {
  const table = POSApp.$("#master-menu-table");
  if (!table) return;

  const menus = await POSApp.fetchJson("assets/json/menus.json");
  renderMasterMenu(table, menus);

  POSApp.$("#add-menu").addEventListener("click", () => {
    POSApp.modal({
      title: "Tambah Menu",
      body: "<p>Form tambah menu akan terhubung ke database pada versi produksi.</p>",
      actions: '<button class="button primary" type="button" data-modal-close>Simpan Dummy</button>'
    });
  });

  table.addEventListener("click", (event) => {
    const action = event.target.closest("[data-menu-action]");
    if (!action) return;
    const menu = menus.find((item) => item.id === Number(action.dataset.id));
    POSApp.toast(`${action.dataset.menuAction} ${menu.name} hanya simulasi prototype.`);
  });
});

function renderMasterMenu(table, menus) {
  table.innerHTML = `
    <thead>
      <tr>
        <th>Foto</th>
        <th>Nama</th>
        <th>Kategori</th>
        <th>Harga</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>
      ${menus.map((menu) => `
        <tr>
          <td><img class="table-image" src="${menu.image}" alt="${menu.name}"></td>
          <td><strong>${menu.name}</strong></td>
          <td>${menu.category}</td>
          <td>${POSApp.formatCurrency(menu.price)}</td>
          <td><span class="badge success">${menu.status}</span></td>
          <td>
            <div class="table-actions">
              <button class="button small secondary" type="button" data-menu-action="Edit" data-id="${menu.id}">Edit</button>
              <button class="button small danger" type="button" data-menu-action="Hapus" data-id="${menu.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `).join("")}
    </tbody>
  `;
}
