// Variable global para guardar los productos de la BD
let productosBaseDatos = [];

// 1. Cargar productos desde el servidor al iniciar
document.addEventListener('DOMContentLoaded', async () => {
    await cargarProductos();
});

async function cargarProductos() {
    try {
        const respuesta = await fetch('/productos'); // Llama a tu servidor Azure
        if (!respuesta.ok) throw new Error('Error al conectar con el servidor');
        
        productosBaseDatos = await respuesta.json(); // Guardamos los datos reales aquí
        mostrarProductos(productosBaseDatos);
    } catch (err) {
        console.error("Fallo al cargar productos desde la BD:", err);
        document.getElementById('gridPrincipal').innerHTML = "<p>Error al cargar productos. Intente más tarde.</p>";
    }
}

// 2. Búsqueda ajustada para usar la variable global
function ejecutarBusqueda() {
    const input = document.getElementById('mainSearch');
    let busqueda = input.value.toLowerCase();

    // Filtramos sobre la variable que trajo los datos de la BD
    const resultados = productosBaseDatos.filter(p => 
        (p.nombre ? p.nombre.toLowerCase().includes(busqueda) : false) || 
        (p.nom ? p.nom.toLowerCase().includes(busqueda) : false)
    );

    mostrarProductos(resultados);
    
    document.getElementById('sectionTitle').innerText = 
        busqueda ? `Resultados para: "${busqueda}"` : "🔥 NUESTRO CATÁLOGO COMPLETO 🔥";
}

// 3. Función de visualización (Sin cambios, es compatible)
function mostrarProductos(lista) {
    const contenedor = document.getElementById('gridPrincipal'); 
    
    if (!contenedor) return;
    
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = `<div class="empty-msg"><p>❌ No hay resultados.</p></div>`;
        return;
    }

    lista.forEach(p => {
        const nombreProducto = p.nom || p.nombre || "Producto sin nombre";
        const precioProducto = p.precio || 0;
        const formatoImagen = p.img || '🛠️';

        contenedor.innerHTML += `
            <div class="item-card">
                <div class="item-img" style="font-size: 60px; display:flex; justify-content:center; align-items:center; min-height: 160px;">
                    ${(formatoImagen.startsWith('http') || formatoImagen.includes('.') || formatoImagen.startsWith('data:'))
                        ? `<img src="${formatoImagen}" alt="${nombreProducto}" style="max-height: 100%; object-fit: contain;">` 
                        : formatoImagen}
                </div>
                <div class="item-name">${nombreProducto}</div>
                <div class="item-price">$${Number(precioProducto).toLocaleString()}</div>
                <button class="btn-add" onclick="alert('Agregado al carrito: ${nombreProducto}')">Agregar</button>
            </div>
        `;
    });
}
