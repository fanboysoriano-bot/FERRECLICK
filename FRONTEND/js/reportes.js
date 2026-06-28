// reportes.js
document.addEventListener('DOMContentLoaded', () => {
    // Solo cargamos si el contenedor existe
    if (document.getElementById('mini-reporte-container')) {
        cargarMiniReporte();
    }
});

async function cargarMiniReporte() {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/reportes-resumen');
        const data = await response.json();
        
        const container = document.getElementById('mini-reporte-container');
        if (container) {
            container.innerHTML = `
                <div class="stat-card">
                    <span class="stat-value">$${data.ventas.toLocaleString()}</span>
                    <span class="stat-label">Ventas Totales</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${data.ordenes.toLocaleString()}</span>
                    <span class="stat-label">Órdenes Finalizadas</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">$${data.ticket.toLocaleString()}</span>
                    <span class="stat-label">Ticket Promedio</span>
                </div>
            `;
        }
    } catch (e) {
        console.error("Error cargando miniatura:", e);
        const container = document.getElementById('mini-reporte-container');
        if(container) container.innerHTML = "<p>Error al cargar datos.</p>";
    }
}

async function expandirReporte() {
    const contenedor = document.getElementById('contenedor-reportes-principal');
    
    // Aplicamos clase CSS para expandir
    contenedor.classList.add('fullscreen');
    
    try {
        const response = await fetch('reportes.html');
        const htmlDetallado = await response.text();
        
        // Inyectamos el reporte completo
        contenedor.innerHTML = `
            <button class="btn-toggle-view" onclick="location.reload()" style="position:fixed; top:20px; right:20px; z-index:10001;">CERRAR REPORTE</button>
            <div style="padding: 40px;">${htmlDetallado}</div>
        `;
    } catch (error) {
        alert("No se encontró el archivo reportes.html");
    }
}