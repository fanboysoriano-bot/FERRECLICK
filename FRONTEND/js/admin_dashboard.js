document.addEventListener("DOMContentLoaded", () => {
    const tipoSesion = localStorage.getItem("tipoSesion");
    const toolbar = document.getElementById("adminToolbar");

    // 1. Verificación de seguridad
    if (tipoSesion === "admin" && toolbar) {
        
        // 2. Inyectamos la barra de herramientas solo para el jefe
        toolbar.innerHTML = `
            <div style="background: #222; color: white; padding: 10px; display: flex; justify-content: center; gap: 20px; border-bottom: 3px solid #f3b333;">
                <span style="font-weight: bold; color: #f3b333;">🛠 MODO ADMINISTRADOR:</span>
                <button onclick="abrirGestionInventario()" style="background: none; border: 1px solid #f3b333; color: white; cursor: pointer; border-radius: 4px; padding: 2px 10px;">Gestionar Inventario</button>
                <button onclick="verReporteVentas()" style="background: none; border: 1px solid #f3b333; color: white; cursor: pointer; border-radius: 4px; padding: 2px 10px;">Ver Ventas</button>
            </div>
        `;
    }
});

// Funciones puente que conectarán con tus otros archivos .js
function abrirGestionInventario() {
    console.log("Abriendo inventario...");
    // Aquí llamaremos a las funciones de inventario.js
}

function verReporteVentas() {
    console.log("Cargando ventas...");
    // Aquí llamaremos a las funciones de ventas.js
}
