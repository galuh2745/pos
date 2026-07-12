// Authentication is intentionally dummy-only for client presentation.
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = POSApp.$("#login-form");
  const registerForm = POSApp.$("#register-form");
  const forgotForm = POSApp.$("#forgot-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = new FormData(loginForm);
      const username = form.get("username").trim();
      const password = form.get("password").trim();
      const role = form.get("role");
      const users = await POSApp.fetchJson("assets/json/users.json");
      const user = users.find((item) => item.username === username && item.password === password && item.role === role);

      if (!user) {
        POSApp.toast("Username, password, atau role tidak cocok.", "error");
        return;
      }

      POSApp.setCurrentUser(user);
      POSApp.toast(`Selamat datang, ${user.name}.`);
      setTimeout(() => {
        window.location.href = role === "Owner" ? "dashboard-owner.html" : "dashboard-kasir.html";
      }, 650);
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(registerForm);
      if (form.get("password") !== form.get("confirmPassword")) {
        POSApp.toast("Konfirmasi password belum sama.", "error");
        return;
      }
      POSApp.toast("Registrasi dummy berhasil. Silakan login.");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 900);
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener("submit", (event) => {
      event.preventDefault();
      alert("Permintaan reset password berhasil dikirim.");
    });
  }
});
