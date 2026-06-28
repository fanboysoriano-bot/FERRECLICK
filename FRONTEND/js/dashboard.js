document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        
        if (!response.ok) throw new Error("Error en la respuesta del servidor");
        
        const data = await response.json();
        
        // --- 1. Llenar la Tabla de Stock ---
        const tbody = document.getElementById('tabla-stock-body');
        
        // Comprobamos que el elemento exista antes de hacer nada
        if (tbody && data.productos) {
            tbody.innerHTML = data.productos.map(p => {
                // Lógica de estado
                let clase = '', texto = '';
                if (p.stock < 5) { clase = 'critico'; texto = 'CRÍTICO'; }
                else if (p.stock <= 10) { clase = 'bajo'; texto = 'BAJO'; }
                else if (p.stock <= 20) { clase = 'mediano'; texto = 'MEDIANO'; }
                else { clase = 'alto'; texto = 'ALTO'; }

                return `
                    <tr>
                        <td>${p.nombre}</td>
                        <td>${p.stock}</td>
                        <td><span class="tag ${clase}">${texto}</span></td>
                    </tr>
                `;
            }).join('');
        } else {
            console.error("No se encontró el elemento tabla-stock-body o no hay datos");
        }

    } catch (error) {
        console.error("Error al cargar dashboard:", error);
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