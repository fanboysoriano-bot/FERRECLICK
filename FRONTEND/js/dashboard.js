document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        const data = await response.json();
        
        const tbody = document.getElementById('tabla-stock-body');
        
        if (data.productos && data.productos.length > 0) {
            tbody.innerHTML = data.productos.map(p => {
                // ... dentro de tu .map() en dashboard.js
let clase = '', texto = '';

if (p.stock <= 5) { 
    clase = 'critico'; texto = 'CRÍTICO'; 
} else if (p.stock >= 6 && p.stock <= 10) { 
    clase = 'bajo'; texto = 'BAJO'; 
} else if (p.stock > 10 && p.stock <= 20) { 
    clase = 'mediano'; texto = 'MEDIANO'; 
} else { 
    clase = 'alto'; texto = 'ALTO'; 
}

return `
    <tr>
        <td>${p.nombre}</td>
        <td>${p.stock}</td>
        <td><span class="tag ${clase}">${texto}</span></td>
    </tr>
`;
            }).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="3">Todo el inventario está en niveles óptimos (>20).</td></tr>';
        }
    } catch (error) {
        console.error("Error al cargar:", error);
    }
});
let todosLosProductos = []; // Variable global para guardar la lista completa

async function cargarDatos() {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        
        // --- AGREGA ESTO PARA DEPURAR ---
        if (!response.ok) {
            console.error("Error en servidor:", await response.text());
            return;
        }
        
        const data = await response.json();
        console.log("Datos recibidos:", data); // <--- DEBE SALIR TU LISTA AQUÍ
        todosLosProductos = data.productos;
        // ... resto de tu código
    } catch (error) { 
        console.error("Error al conectar:", error); 
    }
}

function filtrarLista(lista) {
    const tbody = document.getElementById('tabla-stock-body');
    tbody.innerHTML = lista.map(p => {
        let clase = p.stock < 5 ? 'critico' : p.stock <= 10 ? 'bajo' : 'mediano';
        return `<tr><td>${p.nombre}</td><td>${p.stock}</td><td><span class="tag ${clase}">${p.stock < 5 ? 'CRÍTICO' : p.stock <= 10 ? 'BAJO' : 'MEDIANO'}</span></td></tr>`;
    }).join('');
}

// Función de Búsqueda por SKU
function buscarPorSKU() {
    const sku = document.getElementById('input-sku').value.toUpperCase();
    if (!sku) return filtrarLista(todosLosProductos.filter(p => p.stock <= 20));
    
    // Busca en toda la lista, incluso los de stock > 20
    const encontrado = todosLosProductos.filter(p => p.sku && p.sku.toUpperCase().includes(sku));
    filtrarLista(encontrado);
}
function buscarProducto() {
    const busqueda = document.getElementById('input-sku').value.toUpperCase();
    console.log("Buscando:", busqueda); // <-- Esto te dirá si el input funciona
    
    const encontrados = todosLosProductos.filter(p => {
        // Imprimimos el producto para ver qué campos tiene realmente
        console.log("Producto a comparar:", p); 
        
        const nombre = p.nombre ? p.nombre.toUpperCase() : "";
        const sku = p.sku ? p.sku.toUpperCase() : "";
        
        return nombre.includes(busqueda) || sku.includes(busqueda);
    });
    
    console.log("Resultados encontrados:", encontrados); // <-- Esto te dirá si el filtro está vacío
    filtrarLista(encontrados);
}

////////////////////////////////////////////////////
//NOTIFICACIONES//
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        const data = await response.json();
        const productos = data.productos || [];

        // 1. Lógica de la Tabla: Mostramos hasta 20 (Incluye medianos)
        const tbody = document.getElementById('tabla-stock-body');
        const listaTabla = productos.filter(p => p.stock <= 20);

        tbody.innerHTML = listaTabla.length > 0 
            ? listaTabla.map(p => {
                let clase = p.stock <= 5 ? 'critico' : (p.stock <= 10 ? 'bajo' : 'mediano');
                let texto = p.stock <= 5 ? 'CRÍTICO' : (p.stock <= 10 ? 'BAJO' : 'MEDIANO');
                return `<tr><td>${p.nombre}</td><td>${p.stock}</td><td><span class="tag ${clase}">${texto}</span></td></tr>`;
              }).join('')
            : '<tr><td colspan="3">Todo bajo control (Stock > 20)</td></tr>';

        // 2. Lógica de Notificaciones (Actualizada con mensajes de impacto)
const contenedor = document.getElementById('contenedor-notificaciones');
const listaNotificaciones = productos.filter(p => p.stock <= 10);

contenedor.innerHTML = listaNotificaciones.length > 0 
    ? listaNotificaciones.map(p => {
        let clase = '', icono = '', mensaje = '';

        if (p.stock === 0) {
            clase = 'alerta-critico'; // O una clase 'alerta-agotado' si prefieres
            icono = '🚫';
            mensaje = `<strong>AGOTADO:</strong> ${p.nombre} no tiene existencias. ¡Resurtir urgente!`;
        } else if (p.stock <= 5) {
            clase = 'alerta-critico';
            icono = '⚠️';
            mensaje = `<strong>CRÍTICO:</strong> ${p.nombre} está por agotarse.`;
        } else {
            clase = 'alerta-mediano'; // Usaremos la clase para el color amarillo/bajo
            icono = '🔔';
            mensaje = `<strong>BAJO:</strong> ${p.nombre}, quedan pocas unidades.`;
        }

        const ahora = new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
        
        return `
            <div class="notificacion-card ${clase}">
                <span class="alerta-titulo">${icono} ${mensaje}</span>
                <small>Stock actual: ${p.stock} | ${ahora}</small>
            </div>`;
    }).join('')
    : '<p style="padding:10px; color:#666;">No hay notificaciones pendientes.</p>';
    } catch (error) {
        console.error("Error crítico en dashboard:", error);
    }
});

// REPORTES //
function toggleFullscreen() {
    const contenedor = document.getElementById('reportContent'); // El div principal de tus reportes
    contenedor.classList.toggle('fullscreen');
}
async function cargarReportes(fechaInicio, fechaFin) {
    // 1. Llamada al servidor (crearemos esta ruta en server.js después)
    const response = await fetch(`/api/reportes?inicio=${fechaInicio}&fin=${fechaFin}`);
    const data = await response.json();
    
    // 2. Llenar estadísticas (ejemplo)
    document.querySelector('.stat-value').innerText = `$${data.totalVentas.toLocaleString()}`;
    
    // 3. Llenar tabla de top productos (ejemplo)
    const tbody = document.querySelector('.table-stats tbody');
    tbody.innerHTML = data.topProductos.map((p, index) => `
        <tr>
            <td><div class="rank-box">0${index + 1}</div></td>
            <td><b>${p.nombre}</b><br><small>${p.sku}</small></td>
            <td style="font-weight:bold;">${p.vendidos} unidades</td>
            <td><span>${p.porcentaje}%</span><div class="progress-mini"><div class="progress-fill" style="width: ${p.porcentaje}%;"></div></div></td>
        </tr>
    `).join('');
}
async function cargarMiniReporte() {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/reportes-resumen');
        const data = await response.json(); // Se espera: { ventas: 852430.50, ordenes: 1450, ticket: 1729.50 }
        
        document.getElementById('mini-reporte-container').innerHTML = `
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
    } catch (e) {
        document.getElementById('mini-reporte-container').innerHTML = "Error al cargar datos.";
    }
}