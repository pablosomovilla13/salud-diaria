// Protección: la app no se deja meter dentro de otra página (evita engaños tipo «clickjacking»).
if (window.top !== window.self) {
  document.documentElement.style.display = "none";
  try { window.top.location = window.self.location.href; } catch (e) {}
}
