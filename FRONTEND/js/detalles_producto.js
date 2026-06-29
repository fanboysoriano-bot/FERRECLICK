// js/detalles_producto.js
let precioBase = 0;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Carga inicial del producto
    cargarDetalleProducto();

    // 2. Control de cambios en cantidad para actualizar precio
    const inputCantidad = document.getElementById('cantidadInput');
    inputCantidad.addEventListener('input', () => {
        const cantidad = parseInt(inputCantidad.value) || 1;
        const total = precioBase * cantidad;
        document.getElementById('detPrecio').innerText = `$${total.toLocaleString()}`;
    });

    // 3. Evento añadir al carrito
    document.getElementById('btnAnadir').addEventListener('click', manejarAnadirCarrito);
});

async function cargarDetalleProducto() {
    const id = localStorage.getItem('productoSeleccionadoID');
    if (!id || id === 'undefined') return;

    try {
        const response = await fetch(`/productos/${id}`);
        const prod = await response.json();
        
        precioBase = Number(prod.precio);
        document.getElementById('detNombre').innerText = prod.nombre || prod.nom;
        document.getElementById('detPrecio').innerText = `$${precioBase.toLocaleString()}`;
        document.getElementById('detDesc').innerText = prod.descripcion || "Sin descripción.";
        document.getElementById('detImg').src = '/' + (prod.imagen_url || prod.img);
        document.getElementById('detSku').innerText = `SKU: ${prod.sku || 'N/A'}`;
    } catch (error) {
        console.error("Error al cargar:", error);
    }
}

function manejarAnadirCarrito() {
    const cantidad = parseInt(document.getElementById('cantidadInput').value);
    if (isNaN(cantidad) || cantidad <= 0) {
        Swal.fire('Error', 'Por favor, ingresa una cantidad válida.', 'error');
        return;
    }

    const producto = {
        id: localStorage.getItem('productoSeleccionadoID'),
        nombre: document.getElementById('detNombre').innerText,
        precio: precioBase,
        cantidad: cantidad,
        imagen: document.getElementById('detImg').src,
        sku: document.getElementById('detSku').innerText.replace('SKU: ', '')
    };

    // Lógica para NO duplicar: buscar si ya existe
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const index = carrito.findIndex(item => item.id === producto.id);

    if (index !== -1) {
        carrito[index].cantidad += cantidad; // Suma cantidad si ya existe
    } else {
        carrito.push(producto); // Agrega nuevo si no existe
    }

    localStorage.setItem('carrito', JSON.stringify(carrito));

    // Feedback
    if (localStorage.getItem("usuarioActivo")) {
        Swal.fire({ title: '¡Producto añadido!', icon: 'success', confirmButtonColor: '#f3b333', timer: 2000 });
    } else {
        Swal.fire({
            title: 'Producto añadido',
            text: 'Inicia sesión para ver tus productos añadidos.',
            icon: 'info',
            confirmButtonColor: '#f3b333',
            confirmButtonText: 'Iniciar Sesión'
        }).then((res) => { if (res.isConfirmed) window.location.href = "../login.html"; });
    }
}
function cargarImagenesProducto(idProducto) {
    console.log("--- INICIANDO CARGA ---");
    console.log("ID recibido:", idProducto);

    // 1. Imagen Principal
    const mainImg = document.getElementById('detImg');
    const pathMain = `productos/${idProducto}/foto1.jpg`;
    mainImg.src = pathMain;
    console.log("Ruta principal establecida a:", pathMain);

    // 2. Miniaturas
    for (let i = 2; i <= 4; i++) {
        const thumb = document.getElementById(`thumb${i}`);
        if(thumb) {
            const pathThumb = `productos/${idProducto}/foto${i}.jpg`;
            thumb.src = pathThumb;
            console.log(`Ruta thumb${i} establecida a:`, pathThumb);
        } else {
            console.warn(`No se encontró el elemento con ID: thumb${i}`);
        }
    }
}