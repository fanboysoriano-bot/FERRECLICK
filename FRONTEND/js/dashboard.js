document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        const data = await response.json();

        // 2. Niveles de Stock (Ventana 2)
        const stockContainer = document.querySelector('.grid-container .window:nth-child(2) p');
        stockContainer.innerHTML = `
            <strong>Productos críticos:</strong> ${data.stockBajo}<br>
            <strong>Total productos registrados:</strong> ${data.totalProductos}
        `;

        // 4. Ingresos/Inventario (Ventana 4)
        const inventarioContainer = document.querySelector('.grid-container .window:nth-child(4) p');
        inventarioContainer.innerHTML = `
            <strong>Unidades totales en stock:</strong> ${data.totalInventario}
        `;
        
    } catch (error) {
        console.error("Error al cargar dashboard:", error);
    }
});
function obtenerEstado(stock) {
    if (stock < 5) return { texto: 'CRÍTICO', clase: 'critico' };
    if (stock <= 10) return { texto: 'BAJO', clase: 'bajo' };
    if (stock <= 20) return { texto: 'MEDIANO', clase: 'mediano' };
    return { texto: 'ALTO', clase: 'alto' };
}

// Dentro de tu fetch en dashboard.js:
const tbody = document.getElementById('tabla-stock-body');
tbody.innerHTML = data.productos.map(p => {
    const estado = obtenerEstado(p.stock);
    return `
        <tr>
            <td>${p.nombre}</td>
            <td>${p.stock}</td>
            <td><span class="tag ${estado.clase}">${estado.texto}</span></td>
        </tr>
    `;
}).join('');