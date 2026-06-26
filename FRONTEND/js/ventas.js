document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
    if (document.getElementById('lista-productos')) renderizarResumenAdministrador();
    // Nueva vinculación para el botón de pago
    if (document.getElementById('btn-confirmar-pagar')) configurarBotonPago();
});

window.addEventListener('pageshow', (event) => {
    if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
        refrescarTodoElCarrito();
    }
});

// --- FUNCIONES ORIGINALES (SIN CAMBIOS EN LÓGICA) ---

function actualizarBotonFinalizar() {
    const btnFinalizar = document.getElementById('btn-finalizar');
    if (!btnFinalizar) return;
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    btnFinalizar.style.display = carrito.length > 0 ? "block" : "none";
}

function cargarCarrito() {
    const contenedor = document.getElementById('lista-carrito');
    const totalTxt = document.getElementById('gran-total');
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    if (carrito.length === 0) {
        contenedor.innerHTML = "<h3>Tu carrito está vacío.</h3>";
        if (totalTxt) totalTxt.innerText = "$0";
    } else {
        contenedor.innerHTML = '';
        let sumaTotal = 0;
        carrito.forEach((prod, index) => {
            sumaTotal += prod.precio * prod.cantidad;
            contenedor.innerHTML += `
                <div class="item-carrito">
                    <img src="${prod.imagen}" alt="${prod.nombre}">
                    <div class="info-prod">
                        <h4>${prod.nombre}</h4>
                        <p>Cantidad: ${prod.cantidad} x $${prod.precio.toLocaleString()}</p>
                    </div>
                    <button class="btn-vaciar" onclick="eliminarDelCarrito(${index})">Quitar</button>
                </div>
            `;
        });
        if (totalTxt) totalTxt.innerText = `$${sumaTotal.toLocaleString()}`;
    }
    actualizarBotonFinalizar();
}

function eliminarDelCarrito(index) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carrito.splice(index, 1); 
    localStorage.setItem('carrito', JSON.stringify(carrito));
    refrescarTodoElCarrito(); 
}

function finalizarCompra() {
    alert("¡Gracias por tu compra en FerreClick! Tu pedido está en camino.");
    localStorage.removeItem('carrito'); 
    window.location.href = '../articulos.html';
}

function renderizarEdicionCarrito() {
    const contenedor = document.getElementById('contenedor-edicion');
    if (!contenedor) return;
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    if (carrito.length === 0) {
        contenedor.innerHTML = `<h2>MODIFICAR CARRITO</h2><p>Carrito vacío.</p>`;
        actualizarBotonFinalizar();
        return;
    }
    let htmlBase = `<h2>MODIFICAR CARRITO</h2>`;
    let sumaTotal = 0;
    carrito.forEach((p, index) => {
        sumaTotal += (p.precio * p.cantidad);
        htmlBase += `
            <div class="cart-item">
                <div class="item-info">
                    <div style="font-weight: bold;">${p.nombre}</div>
                    <div style="font-weight: 900;">$${p.precio.toLocaleString()}</div>
                </div>
                <div class="qty-controls">
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, -1)">-</button>
                    <input type="text" value="${p.cantidad}" class="qty-input" readonly>
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
                <button class="btn-remove" onclick="eliminarDelCarrito(${index})">X ELIMINAR</button>
            </div>
        `;
    });
    htmlBase += `<div>Total: $${sumaTotal.toLocaleString()}</div>`;
    contenedor.innerHTML = htmlBase;
    actualizarBotonFinalizar();
}

function cambiarCantidad(index, delta) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    if (carrito[index]) {
        carrito[index].cantidad = Math.max(1, carrito[index].cantidad + delta);
        localStorage.setItem('carrito', JSON.stringify(carrito));
        refrescarTodoElCarrito(); 
    }
}

function vaciarCarrito() {
    if(confirm("¿Estás seguro de que quieres vaciar el carrito?")) {
        localStorage.removeItem('carrito');
        window.location.href = '../articulos.html';
    }
}

// --- REDIRECCIÓN CORREGIDA ---

function configurarBotonPago() {
    const btn = document.getElementById('btn-confirmar-pagar');
    if (btn) {
        btn.onclick = () => window.location.href = 'direccion_entrega.html';
    }
}

// --- FUNCIONES ADICIONALES ---

function renderizarResumenCargos() {
    const subtotalTxt = document.querySelector('.row:nth-child(1) span:nth-child(2)');
    const totalTxt = document.querySelector('.row.total span:nth-child(2)');
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let subtotal = carrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);
    if (subtotalTxt) subtotalTxt.innerText = `$${subtotal.toLocaleString()}`;
    if (totalTxt) totalTxt.innerText = `$${(subtotal * 1.16 + 150).toLocaleString()}`;
}

function cargarDireccionesUsuario() {
    const listaDiv = document.getElementById('lista-direcciones-dinamica');
    if (!listaDiv) return;
    let direcciones = JSON.parse(localStorage.getItem('direcciones_usuario')) || [];
    listaDiv.innerHTML = direcciones.length > 0 ? "" : "<p>No hay direcciones.</p>";
    direcciones.forEach((dir, i) => {
        listaDiv.innerHTML += `<div class="address-card" onclick="seleccionarDireccion(this)">${dir.nombre}</div>`;
    });
}

function seleccionarDireccion(elemento) {
    document.querySelectorAll('.address-card').forEach(c => c.classList.remove('active'));
    elemento.classList.add('active');
    document.getElementById('btn-continuar-pago').style.display = 'block';
}

function mostrarFormularioDireccion() { window.location.href = 'nueva_direccion.html'; }

function guardarNuevaDireccion() {
    const nuevaDir = { nombre: document.getElementById('nombre_recibe').value };
    let dirs = JSON.parse(localStorage.getItem('direcciones_usuario')) || [];
    dirs.push(nuevaDir);
    localStorage.setItem('direcciones_usuario', JSON.stringify(dirs));
    window.location.href = 'direccion_entrega.html';
}

function renderizarResumenAdministrador() {
    const cont = document.getElementById('lista-productos');
    let prod = JSON.parse(localStorage.getItem('carrito')) || [];
    if (cont) cont.innerHTML = prod.map(p => `<span>${p.nombre}</span>`).join('');
}

function refrescarTodoElCarrito() {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
}