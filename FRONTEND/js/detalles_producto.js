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
function renderizarCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const contenedor = document.getElementById('contenedorCarrito'); // El div donde salen los productos
    const totalElemento = document.getElementById('totalPagar'); // Donde sale el $120
    const btnFinalizar = document.getElementById('btnFinalizar'); // Tu botón de finalizar

    // 1. Limpiar el contenedor antes de pintar
    contenedor.innerHTML = '';

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p>Tu carrito está vacío.</p>';
        totalElemento.innerText = '$0';
        btnFinalizar.disabled = true; // DESHABILITAR
        btnFinalizar.style.opacity = '0.5'; // Estilo visual de deshabilitado
        return;
    }

    // 2. Si hay productos, calcular total y pintar
    let total = 0;
    carrito.forEach((prod, index) => {
        total += (prod.precio * prod.cantidad);
        // ... (aquí tu código para crear el HTML de cada producto)
        // Asegúrate de que el botón de "Quitar" llame a una función que:
        // 1. Elimine del array.
        // 2. Guarde en localStorage.
        // 3. Vuelva a llamar a renderizarCarrito()
    });

    totalElemento.innerText = `$${total}`;
    btnFinalizar.disabled = false; // HABILITAR
    btnFinalizar.style.opacity = '1';
}