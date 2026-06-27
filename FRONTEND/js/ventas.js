const API_URL = "https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net";

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
    if (document.getElementById('lista-productos')) renderizarResumenFinal();
    if (document.getElementById('lista-direcciones-dinamica')) cargarDireccionesDesdeBD();
    
    // Validación del botón continuar pago
    const btnContinuar = document.getElementById('btn-continuar-pago');
    if (btnContinuar) {
        btnContinuar.addEventListener('click', (e) => {
            const direccionSeleccionada = localStorage.getItem('direccion_seleccionada');
            if (!direccionSeleccionada) {
                e.preventDefault();
                alert("Por favor, selecciona una dirección de la lista antes de continuar.");
            } else {
                window.location.href = 'pago_final.html';
            }
        });
    }
});

window.addEventListener('pageshow', (event) => {
    if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
        refrescarTodoElCarrito();
    }
});

// --- FUNCIONES DE CARRITO ---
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
    // Nota: Asegúrate de guardar 'total_final_pagado' en el localStorage antes de llamar a esto
    const totalPagar = localStorage.getItem('total_final_pagado') || "$0.00";
    const numeroOrden = "FC-" + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem('ultima_orden', numeroOrden);
    localStorage.setItem('ultimo_total', totalPagar);
    window.location.href = 'orden_finalizada.html';
}

function renderizarEdicionCarrito() {
    const contenedor = document.getElementById('contenedor-edicion');
    if (!contenedor) return;
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        contenedor.innerHTML = `<h2>MODIFICAR CARRITO</h2><p>Aún no has agregado productos.</p>`;
        actualizarBotonFinalizar();
        return;
    }

    let htmlBase = `<h2>MODIFICAR CARRITO</h2>`;
    let sumaTotal = 0;
    carrito.forEach((p, index) => {
        sumaTotal += (p.precio * p.cantidad);
        htmlBase += `
            <div class="cart-item">
                <div>${p.nombre} - $${p.precio.toLocaleString()}</div>
                <div class="qty-controls">
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, -1)">-</button>
                    <input type="text" value="${p.cantidad}" readonly>
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
                <button class="btn-remove" onclick="eliminarDelCarrito(${index})">X ELIMINAR</button>
            </div>
        `;
    });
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

function renderizarResumenFinal() {
    const contenedor = document.getElementById('lista-productos');
    const metodo = localStorage.getItem('metodo_envio') || 'domicilio';
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let subtotal = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    let iva = subtotal * 0.16;
    let precioEnvio = (metodo === 'tienda') ? 0 : 150.00;
    let total = subtotal + iva + precioEnvio;

    if(contenedor) {
        contenedor.innerHTML = carrito.map(p => `<div>${p.cantidad}x ${p.nombre} - $${(p.precio * p.cantidad).toLocaleString()}</div>`).join('');
    }
    
    if(document.getElementById('calculo-subtotal')) {
        document.getElementById('calculo-subtotal').innerText = `$${subtotal.toFixed(2)}`;
        document.getElementById('calculo-iva').innerText = `$${iva.toFixed(2)}`;
        document.getElementById('costo-envio').innerText = (metodo === 'tienda') ? "¡GRATIS!" : `$${precioEnvio.toFixed(2)}`;
        document.getElementById('gran-total').innerText = `$${total.toFixed(2)}`;
        // Guardamos el total para la página final
        localStorage.setItem('total_final_pagado', total.toFixed(2));
    }
}

// --- DIRECCIONES ---
async function cargarDireccionesDesdeBD() {
    const idUsuario = localStorage.getItem('id_usuario') || 0;
    const listaContainer = document.getElementById('lista-direcciones-dinamica');
    if (!listaContainer) return;
    try {
        const response = await fetch(`${API_URL}/obtener-direcciones/${idUsuario}`);
        const direcciones = await response.json();
        listaContainer.innerHTML = direcciones.length === 0 ? '<p>No hay direcciones.</p>' : '';
        direcciones.forEach((dir) => {
            listaContainer.innerHTML += `
                <div class="address-card" onclick="seleccionarDireccion(this)">
                    <div>${dir.calle} #${dir.num_exterior}, ${dir.municipio}</div>
                    <div class="status-check"><button>Seleccionar</button></div>
                </div>
            `;
        });
    } catch (error) { console.error("Error:", error); }
}

function seleccionarDireccion(elemento) {
    document.querySelectorAll('.address-card').forEach(card => card.classList.remove('active'));
    elemento.classList.add('active');
    localStorage.setItem('direccion_seleccionada', 'guardada'); // Marca que hay una seleccionada
    document.getElementById('btn-continuar-pago').style.display = 'block';
}

function mostrarFormularioDireccion() { window.location.href = 'nueva_direccion.html'; }

function refrescarTodoElCarrito() {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
}