dodocument.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        const data = await response.json();
        
        const tbody = document.getElementById('tabla-stock-body');
        
        if (data.productos && data.productos.length > 0) {
            tbody.innerHTML = data.productos.map(p => {
                let clase = '', texto = '';

                // Lógica corregida:
                // Si stock es 5 o menos, es CRÍTICO
                if (p.stock <= 5) { 
                    clase = 'critico'; texto = 'CRÍTICO'; 
                } 
                // Si es entre 6 y 10, es BAJO
                else if (p.stock <= 10) { 
                    clase = 'bajo'; texto = 'BAJO'; 
                } 
                // Si es entre 11 y 20, es MEDIANO
                else if (p.stock <= 20) { 
                    clase = 'mediano'; texto = 'MEDIANO'; 
                } 
                // Si es mayor a 20, es ALTO
                else { 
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
            tbody.innerHTML = '<tr><td colspan="3">No hay productos registrados.</td></tr>';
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