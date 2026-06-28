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
function generarNotificaciones(productos) {
    const contenedor = document.getElementById('contenedor-notificaciones');
    
    // Filtramos solo productos que tienen algún detalle de stock (<= 20)
    const productosAAtender = productos.filter(p => p.stock <= 20);
    
    contenedor.innerHTML = productosAAtender.map(p => {
        let clase = '', mensaje = '', icono = '';
        
        if (p.stock === 0) {
            clase = 'alerta-agotado';
            mensaje = `¡Agotado! ${p.nombre} no tiene existencias.`;
            icono = '🚫';
        } else if (p.stock < 5) {
            clase = 'alerta-critico';
            mensaje = `¡Crítico! ${p.nombre} están por acabarse (${p.stock} restantes).`;
            icono = '⚠️';
        } else {
            clase = 'alerta-mediano';
            mensaje = `Quedan pocas piezas de ${p.nombre} (${p.stock} restantes).`;
            icono = 'ℹ️';
        }
        
        return `
            <div class="notificacion-card ${clase}">
                <span class="alerta-titulo">${icono} ${mensaje}</span>
            </div>
        `;
    }).join('');
}
async function cargarDashboard() {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        const data = await response.json();
        
        // 1. Llenamos el stock (tabla)
        filtrarLista(data.productos.filter(p => p.stock <= 20));
        
        // 2. Llenamos las notificaciones (nuevo)
        generarNotificaciones(data.productos);
        
    } catch (error) {
        console.error("Error al cargar dashboard:", error);
    }
}