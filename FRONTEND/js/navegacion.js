// 🔐 Ir a login
function irLogin(){
    window.location.href = "usuario/login.html";
}

// 🛒 Ir a carrito
function irCarrito(){
    window.location.href = "cliente/carrito.html";
}

// 🏠 Ir al inicio desde subcarpetas (LA FLECHA <)
function irInicio(){
    window.location.href = "../index.html";
}

// 🔙 Volver al inicio (alias para la flecha)
function volverInicio(){
    window.location.href = "../index.html";
}

// 📝 Control del Modal
function irRegistro(){
    const modal = document.getElementById('modalRol');
    if(modal) {
        modal.style.display = "flex";
    } else {
        window.location.href = "usuario/registro.html";
    }
}

function cerrarMenuRegistro() {
    const modal = document.getElementById('modalRol');
    if(modal) modal.style.display = "none";
}

function redirigirRegistro(tipo) {
    if(tipo === 'cliente') {
        window.location.href = "usuario/registro.html";
    } else if(tipo === 'admin') {
        window.location.href = "usuario/registroAdmin.html";
    }
}
// Seleccionamos todos los elementos de la lista del menú lateral
document.querySelectorAll('.categorias li').forEach(elemento => {
    elemento.addEventListener('click', () => {
        // Obtenemos el nombre de la categoría (ej: "Máquinas y Accesorios")
        const nombreCategoria = elemento.textContent.trim();
        
        console.log("Filtrando por:", nombreCategoria);
        
        // Llamamos a la función que va al backend
        filtrarPorCategoria(nombreCategoria);
    });
});

async function filtrarPorCategoria(cat) {
    try {
        const res = await fetch(`http://localhost:3000/productos/${encodeURIComponent(cat)}`);
        const datos = await res.json();
        
        console.log("Productos encontrados:", datos);
        // Aquí llamarás a la función que limpia tu catálogo y pone los nuevos productos
    } catch (error) {
        console.error("Error al conectar con el servidor", error);
    }
}

async function cargarProductosPorCategoria(categoria) {
    try {
        const respuesta = await fetch(`http://localhost:3000/productos/${categoria}`);
        const productos = await respuesta.json();
        
        // Aquí llamas a tu función de interfaz.js para mostrar los resultados
        renderizarProductos(productos); 
    } catch (error) {
        console.error("Error al filtrar:", error);
    }
}
