console.log("El script de adminLogic está cargado correctamente");

document.addEventListener("DOMContentLoaded", () => {
    const formAdmin = document.getElementById("formRegistroAdmin");
    const aviso = document.getElementById("avisoInhabilitado");

    formAdmin.addEventListener("submit", (e) => {
        e.preventDefault();
        console.log("Botón presionado");

        formAdmin.style.display = "none";

        if (aviso) {
            aviso.style.display = "block";
        }
    });
});