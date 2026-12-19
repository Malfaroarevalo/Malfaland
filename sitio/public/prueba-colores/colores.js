const botones = document.querySelectorAll(".colores button");

for (const boton of botones) {
  boton.addEventListener("click", () => {
    document.body.dataset.fondo = boton.value;
    for (const opcion of botones) {
      opcion.setAttribute("aria-pressed", String(opcion === boton));
    }
  });
}
