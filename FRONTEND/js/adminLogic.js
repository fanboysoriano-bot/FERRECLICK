document.addEventListener("DOMContentLoaded", () => {
    const formAdmin = document.getElementById("formRegistroAdmin");
    const aviso = document.getElementById("avisoInhabilitado");

    if (formAdmin) {
        formAdmin.addEventListener("submit", (e) => {
            e.preventDefault(); // Detiene el envío
            formAdmin.style.display = "none"; // Oculta el formulario
            if (aviso) aviso.style.display = "block"; // Muestra el mensaje
        });
    }
});