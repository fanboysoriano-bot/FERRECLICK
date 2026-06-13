// 1. BASE DE DATOS TEMPORAL (Se queda por si la búsqueda la requiere)
const productos = [
    { id: 1, nombre: "Taladro Percutor DeWalt 20V", precio: 3299, cat: "Electricas", img: "⚡" },
    { id: 2, nombre: "Martillo BOMVINK Profesional", precio: 250, cat: "Mano", img: "🔨" }
    // ... puedes dejar los demás si quieres, no estorban
];

// ⚠️ COMENTAMOS ESTO para que MySQL tome el control al arrancar
// document.addEventListener('DOMContentLoaded', () => {
//     mostrarProductos(productos);
// });

function ejecutarBusqueda() {
    const input = document.getElementById('mainSearch'); // Sincronizado con el id de tu index.html
    let busqueda = input.value;

    const busquedaLimpia = busqueda.replace(/[^a-zA-Z0-9 ]/g, "");
    
    if (busqueda !== busquedaLimpia) {
        alert("Caracteres no permitidos eliminados por seguridad.");
    }

    // Aquí busca sobre el array local; más adelante podrás hacer un fetch de búsqueda si quieres
    const resultados = productos.filter(p => 
        p.nombre.toLowerCase().includes(busquedaLimpia.toLowerCase())
    );

    mostrarProductos(resultados);
    
    document.getElementById('sectionTitle').innerText = 
        busquedaLimpia ? `Resultados para: "${busquedaLimpia}"` : "🔥 LOS MÁS VENDIDOS DEL MES 🔥";
}

function mostrarProductos(lista) {
    // Apuntamos al contenedor real de tu index.html
    const contenedor = document.getElementById('gridPrincipal'); 
    
    if (!contenedor) {
        console.warn("No se encontró el contenedor #gridPrincipal en el HTML");
        return;
    }
    
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = `
            <div class="empty-msg">
                <p>❌ No hay resultados disponibles.</p>
            </div>`;
        return;
    }

    lista.forEach(p => {
        // 🔍 ASIGNACIÓN EXACTA BASADA EN TU CONSOLA MYSQL:
        const nombreProducto = p.nom || p.nombre || "Producto sin nombre";
        const precioProducto = p.precio || 0;
        const formatoImagen = p.img || '🛠️';

        contenedor.innerHTML += `
            <div class="item-card">
                <div class="item-img" style="font-size: 60px; display:flex; justify-content:center; align-items:center; min-height: 160px;">
                    ${(formatoImagen.startsWith('http') || formatoImagen.includes('.') || formatoImagen.startsWith('data:'))
                        ? `<img src="${formatoImagen}" alt="${nombreProducto}" class="item-img" style="max-height: 100%; object-fit: contain;">` 
                        : formatoImagen}
                </div>
                <div class="item-name">${nombreProducto}</div>
                <div class="item-price">$${Number(precioProducto).toLocaleString()}</div>
                <button class="btn-add" onclick="alert('Agregado al carrito: ${nombreProducto}')">Agregar</button>
            </div>
        `;
    });
}