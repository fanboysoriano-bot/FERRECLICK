// Función para alternar vista
async function toggleFullscreen() {
    const contenedor = document.getElementById('contenedor-reportes-principal');
    const esFullscreen = contenedor.classList.toggle('fullscreen');

    if (esFullscreen) {
        // Al expandir, cargamos el reporte completo (de tu archivo reportes.html)
        const response = await fetch('reportes.html');
        const htmlCompleto = await response.text();
        contenedor.innerHTML = htmlCompleto; // Esto reemplaza todo por el reporte detallado
    } else {
        // Al contraer, recargamos la vista resumida
        location.reload(); // La forma más segura de regresar al estado original del dashboard
    }
}

// Función para cargar los números resumen (estos se ven sin expandir)
async function cargarResumenReportes() {
    const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/reportes-resumen');
    const data = await response.json();
    
    document.getElementById('stats-mini').innerHTML = `
        <div class="stat-card">
            <span class="stat-value">$${data.totalVentas.toLocaleString()}</span>
            <span class="stat-label">Ventas Totales</span>
        </div>
        <div class="stat-card">
            <span class="stat-value">${data.ordenes}</span>
            <span class="stat-label">Órdenes</span>
        </div>
        <div class="stat-card">
            <span class="stat-value">$${data.ticketPromedio.toLocaleString()}</span>
            <span class="stat-label">Ticket Promedio</span>
        </div>
    `;
}
async function expandirReporte() {
    const contenedor = document.getElementById('contenedor-reportes-principal');
    
    // Aplicamos la clase CSS de pantalla completa
    contenedor.classList.add('fullscreen');
    
    // Traemos el reporte completo del archivo HTML
    const response = await fetch('reportes.html');
    const htmlDetallado = await response.text();
    
    // Reemplazamos todo el contenido del recuadro 3 con el reporte completo
    contenedor.innerHTML = `
        <button onclick="location.reload()" style="position:fixed; top:10px; right:10px;">Cerrar Reporte</button>
        ${htmlDetallado}
    `;
}