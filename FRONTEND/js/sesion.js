// --- ARCHIVO: js/sesion.js ---
document.addEventListener("DOMContentLoaded", () => {
    const btnSalir = document.getElementById("btnCerrarSesion");

    if (btnSalir) {
        btnSalir.addEventListener("click", (e) => {
            e.preventDefault(); // Evita que el enlace haga cosas raras

            // 🚪 Borramos los datos de la sesión
            localStorage.removeItem("tipo");
            localStorage.removeItem("usuarioActivo");

            alert("Cerrando sesión en FerreClick...");
            
            // Redirigimos al login (ajusta la ruta según tu carpeta)
            window.location.href = "vistas/login.html"; 
        });
    }
});
