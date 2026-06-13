// ============================================================
// UTILIDADES GLOBALES (app.js)
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    console.log("FerreClick iniciado 🚀");
});

// Función global para mostrar/ocultar contraseñas
function togglePassword(inputId, btnId) {
    let input = document.getElementById(inputId);
    let btn = document.getElementById(btnId);

    if (!input) return;

    if (input.type === "password") {
        input.type = "text";
        if (btn) btn.innerText = "Ocultar";
    } else {
        input.type = "password";
        if (btn) btn.innerText = "Ver";
    }
}