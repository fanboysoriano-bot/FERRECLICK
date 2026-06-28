const API_URL = "https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net";
document.addEventListener('DOMContentLoaded', () => {
    // Solo ejecutamos la lógica si el contenedor existe en la página actual
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
    if (document.getElementById('lista-productos')) renderizarResumenAdministrador();
    if (document.getElementById('lista-direcciones-dinamica')) {
        cargarDireccionesDesdeBD();
    }
});

// Protección contra caché: Refresca al volver con el botón "Atrás"
window.addEventListener('pageshow', (event) => {
    if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
        refrescarTodoElCarrito();
    }
});

// --- FUNCIONES ---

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

// Agrega esto en tu función que maneja el botón "CONFIRMAR Y FINALIZAR"
function finalizarCompra() {
    const totalPagar = localStorage.getItem('total_final_pagado'); // O de donde saques el total
    const numeroOrden = "FC-" + Math.floor(1000 + Math.random() * 9000); // Genera un número aleatorio
    
    // Guardamos para que la página final los lea
    localStorage.setItem('orden_confirmada', numeroOrden);
    localStorage.setItem('monto_confirmado', totalPagar);
    
    // Redirigir a la pantalla de éxito
    window.location.href = 'orden_finalizada.html';
}

function renderizarEdicionCarrito() {
    const contenedor = document.getElementById('contenedor-edicion');
    
    if (!contenedor) return;
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <h2 style="margin-top:0; border-left: 5px solid #f4b400; padding-left: 15px;">MODIFICAR CARRITO</h2>
            <p style="text-align: center; color: #666; margin: 40px 0;">Aún no has agregado productos al carrito.</p>
        `;
        actualizarBotonFinalizar();
        return;
    }

    let htmlBase = `
        <h2 style="margin-top:0; border-left: 5px solid #f4b400; padding-left: 15px;">MODIFICAR CARRITO</h2>
        <p style="color: #666; font-size: 14px;">Actualiza las cantidades o remueve artículos antes de finalizar.</p>
    `;

    let sumaTotal = 0;
    carrito.forEach((p, index) => {
        const subtotal = p.precio * p.cantidad;
        sumaTotal += subtotal;
        htmlBase += `
            <div class="cart-item">
                <div class="item-info">
                    <div style="font-weight: bold; font-size: 16px;">${p.nombre}</div>
                    <div style="font-size: 13px; color: #888;">SKU: ${p.sku || 'N/A'}</div>
                    <div style="font-weight: 900; margin-top: 5px;">$${p.precio.toLocaleString()}</div>
                </div>
                <div class="qty-controls">
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, -1)">-</button>
                    <input type="text" value="${p.cantidad}" class="qty-input" readonly>
                    <button class="btn-qty" onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
                <div style="font-weight: bold; width: 100px; text-align: right;">$${subtotal.toLocaleString()}</div>
                <button class="btn-remove" onclick="eliminarDelCarrito(${index})">X ELIMINAR</button>
            </div>
        `;
    });

    htmlBase += `
        <div style="margin-top: 30px; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid #f4b400; padding-top: 20px;">
            <div style="font-size: 20px; font-weight: 900;">Total: $${sumaTotal.toLocaleString()}</div>
            <button class="btn-primary" onclick="vaciarCarrito()" style="background: #1f1f1f; color: #f4b400; padding: 10px 20px; border: none; cursor: pointer;">VACIAR CARRITO</button>
        </div>
    `;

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
    if(confirm("¿Estás seguro de que quieres vaciar todo el carrito?")) {
        localStorage.removeItem('carrito');
        window.location.href = '../articulos.html';
    }
}

// En tu ventas.js, agrega esta función:
function renderizarResumenFinal() {
    const contenedor = document.getElementById('lista-productos');
    const metodo = localStorage.getItem('metodo_envio') || 'domicilio'; // default domicilio
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    // 1. Calcular subtotales
    let subtotal = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    let iva = subtotal * 0.16;
    let precioEnvio = (metodo === 'tienda') ? 0 : 150.00;
    let total = subtotal + iva + precioEnvio;

    // 2. Renderizar lista de productos
    contenedor.innerHTML = carrito.map(p => `
        <div style="display: flex; justify-content: space-between;">
            <span>${p.cantidad}x ${p.nombre}</span>
            <span>$${(p.precio * p.cantidad).toLocaleString()}</span>
        </div>
    `).join('');

    // 3. Inyectar cálculos en el DOM (Si los elementos existen)
    if(document.getElementById('calculo-subtotal')) {
        document.getElementById('calculo-subtotal').innerText = `$${subtotal.toFixed(2)}`;
        document.getElementById('calculo-iva').innerText = `$${iva.toFixed(2)}`;
        document.getElementById('costo-envio').innerText = (metodo === 'tienda') ? "¡GRATIS!" : `$${precioEnvio.toFixed(2)}`;
        document.getElementById('gran-total').innerText = `$${total.toFixed(2)}`;
        document.getElementById('tabla-calculos').style.display = 'block';
    }
}
async function cargarDireccionesDesdeBD() {
    const idUsuario = localStorage.getItem('id_usuario') || 0;
    const listaContainer = document.getElementById('lista-direcciones-dinamica');

    if (!listaContainer) return;

    try {
        // Consultamos la ruta que creamos en tu servidor
        const response = await fetch(`${API_URL}/obtener-direcciones/${idUsuario}`);
        const direcciones = await response.json();

        listaContainer.innerHTML = ''; // Limpiar antes de cargar

        if (direcciones.length === 0) {
            listaContainer.innerHTML = `<p style="text-align:center; color:#999; margin-bottom:20px;">No tienes direcciones guardadas aún.</p>`;
        } else {
            direcciones.forEach((dir) => {
                listaContainer.innerHTML += `
                    <div class="address-card" onclick="seleccionarDireccion(this)">
                        <div class="address-info">
                            <span class="address-tag">CASA</span>
                            <div style="font-weight: bold; font-size: 16px;">Dirección guardada</div>
                            <div>${dir.calle} #${dir.num_exterior}, ${dir.num_interior || ''}</div>
                            <div>${dir.municipio}, ${dir.estado}, CP ${dir.cp}</div>
                        </div>
                        <div class="status-check"><button>Seleccionar</button></div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error("Error al cargar direcciones:", error);
    }
}
//seleciunar direccion
function seleccionarDireccion(elemento) {
    // 1. Quitamos la selección a todas las tarjetas
    document.querySelectorAll('.address-card').forEach(card => {
        card.classList.remove('active');
        card.querySelector('.status-check').innerHTML = '<button>Seleccionar</button>';
    });
    
    // 2. Marcamos solo la que el usuario tocó
    elemento.classList.add('active');
    elemento.querySelector('.status-check').innerHTML = '<b style="color:#28a745;">✓ SELECCIONADA</b>';
    
    // 3. Guardamos en la memoria
    localStorage.setItem('direccion_seleccionada', 'confirmada'); 

    // 4. ¡HABILITAMOS EL BOTÓN!
    document.getElementById('btn-continuar-pago').disabled = false;
}

function mostrarFormularioDireccion() {
    window.location.href = 'nueva_direccion.html';
}

function mostrarFormularioDireccion() { window.location.href = 'nueva_direccion.html'; }
async function guardarNuevaDireccion() {
    const idUsuario = localStorage.getItem('id_usuario');

    // Obtener valores
    const nuevaDir = {
        id_usuario: parseInt(idUsuario),
        calle: document.getElementById('calle').value.trim(),
        num_exterior: document.getElementById('num_exterior').value.trim(),
        num_interior: document.getElementById('num_interior').value.trim(),
        entre_calle_1: document.getElementById('entre_calle_1').value.trim(),
        entre_calle_2: document.getElementById('entre_calle_2').value.trim(),
        estado: document.getElementById('estado').value,
        municipio: document.getElementById('municipio').value.trim(),
        cp: document.getElementById('cp').value.trim()
    };

    // Validación estricta: Todos los campos deben tener contenido
    const valores = Object.values(nuevaDir);
    if (valores.some(val => val === "" || val === null || val === undefined)) {
        alert("Por favor, completa TODOS los campos. No pueden quedar vacíos.");
        return;
    }
    // 3. Validación básica de campos obligatorios en el lado del cliente
    if (!nuevaDir.calle || !nuevaDir.num_exterior || !nuevaDir.estado || !nuevaDir.municipio || !nuevaDir.cp) {
        alert("Por favor, llena los campos obligatorios.");
        return;
    }

    // 4. Enviar los datos al servidor
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/guardar-direccion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevaDir)
        });

        const result = await response.json();

        if (response.ok) {
            alert("¡Dirección guardada exitosamente!");
            window.location.href = 'direccion_entrega.html';
        } else {
            // Mostramos el error real que viene del servidor (Azure)
            alert("Error al guardar: " + (result.error || "Revisa la consola"));
            console.error("Detalle del error:", result);
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        alert("No se pudo conectar con el servidor. Verifica tu conexión a internet.");
    }
}

function refrescarTodoElCarrito() {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
}
// --- Lógica de navegación y validación de direcciones ---
document.addEventListener('DOMContentLoaded', () => {
    const btnContinuar = document.getElementById('btn-continuar-pago');
    
    if (btnContinuar) {
        btnContinuar.addEventListener('click', (e) => {
            // Verificamos si existe una dirección seleccionada en el localStorage
            const direccionSeleccionada = localStorage.getItem('direccion_seleccionada');
            
            // Si NO hay dirección, detenemos el proceso y avisamos
            if (!direccionSeleccionada) {
                e.preventDefault(); 
                alert("¿Esta es la direcion que deseseas confirmar?.");
            } else {
                // Si sí hay dirección, redirigimos manualmente a la página de pago
                window.location.href = 'pago_final.html';
            }
        });
    }
});
function completarPago() {
    // 1. Generamos el número de orden (fijo para que no cambie al recargar)
    const numeroOrden = "FC-" + Math.floor(1000 + Math.random() * 9000);
    
    // 2. Tomamos el total del DOM (el que ya se calculó en renderizarResumenFinal)
    const totalFinal = document.getElementById('gran-total').innerText;

    // 3. GUARDAMOS EN LOCALSTORAGE
    localStorage.setItem('ultima_orden', numeroOrden);
    localStorage.setItem('ultimo_total', totalFinal);

    // 4. REDIRIGIMOS
    window.location.href = 'orden_finalizada.html';
}
// Esta función se debe llamar cuando el usuario confirma el pago exitoso
async function finalizarCompraDefinitiva() {
    const btn = document.querySelector('.btn-finalizar-pago'); // Cambia por tu clase real
    if (btn) btn.disabled = true; // Evitar doble click

    const carrito = JSON.parse(localStorage.getItem('carrito') || "[]");
    const totalFinal = localStorage.getItem('ultimo_total') || "0";
    const timestamp = new Date().getTime().toString().slice(-6);
    const numeroOrden = "FC-" + Math.floor(1000 + Math.random() * 9000) + "-" + timestamp;

    const datosPedido = {
        id_usuario: localStorage.getItem('id_usuario'),
        numero_orden: numeroOrden,
        total: parseFloat(totalFinal.replace(/[^0-9.]/g, '')), // Limpia el signo $
        productos: carrito
    };

    try {
        const response = await fetch(`${API_URL}/api/guardar-pedido`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosPedido)
        });

        if (response.ok) {
            localStorage.setItem('orden_confirmada', numeroOrden);
            localStorage.setItem('monto_confirmado', totalFinal);
            
            // Borramos el carrito solo si el pedido se guardó con éxito
            localStorage.removeItem('carrito');
            
            window.location.replace('orden_finalizada.html');
        } else {
            alert("Hubo un error al registrar tu pedido. Intenta nuevamente.");
            if (btn) btn.disabled = false;
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Error de conexión al servidor.");
        if (btn) btn.disabled = false;
    }
}
async function registrarPedidoEnBD() {
    // 1. Recolectamos toda la info de los lugares donde la guardaste
    const datosPedido = {
        id_usuario: localStorage.getItem('id_usuario'),
        numero_orden: localStorage.getItem('orden_confirmada'),
        total: parseFloat(localStorage.getItem('monto_confirmado')),
        productos: JSON.parse(localStorage.getItem('carrito')),
        direccion: localStorage.getItem('direccion_final_pedido')
    };

    // 2. Enviamos al servidor
    const response = await fetch(`${API_URL}/api/guardar-pedido`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosPedido)
    });

    if (response.ok) {
        console.log("Pedido guardado en base de datos correctamente.");
    } else {
        console.error("Error al guardar en BD.");
    }
}
