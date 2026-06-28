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

function expandirReporte() {
    alert("¡El botón funciona!");
    window.open('reportes.html', '_blank');
}
// Ejemplo de cómo llenar tus nuevos campos desde reportes.js
async function llenarReporte(data) {
    // Llenar estadísticas superiores
    document.getElementById('ventasTotales').innerText = `$${data.ventas.toLocaleString()}`;
    document.getElementById('ordenesFinalizadas').innerText = data.ordenes.toLocaleString();
    document.getElementById('ticketPromedio').innerText = `$${data.ticket.toLocaleString()}`;

    // Llenar tabla de productos
    const tbody = document.getElementById('topProductos');
    tbody.innerHTML = data.productos.map((p, index) => `
        <tr>
            <td><div class="rank-box">${index + 1}</div></td>
            <td>${p.nombre}</td>
            <td>${p.unidades}</td>
            <td>
                ${p.porcentaje}%
                <div class="progress-mini"><div class="progress-fill" style="width: ${p.porcentaje}%"></div></div>
            </td>
        </tr>
    `).join('');
    
    // Llenar ingresos
    document.getElementById('totalIngresos').innerText = `$${data.totalIngreso.toLocaleString()}`;
    // ... etc para los otros campos
}