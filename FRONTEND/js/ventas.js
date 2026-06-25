document.addEventListener('DOMContentLoaded', () => {
    cargarCarrito();
});

// ESTO SOLUCIONA EL PROBLEMA AL REGRESAR CON EL BOTÓN "ATRÁS"
window.addEventListener('pageshow', (event) => {
    // Si la página se carga desde el caché (navegación hacia atrás)
    if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
        // Obligamos a reconstruir la interfaz para que se vea bien
        refrescarTodoElCarrito();
    }
});

// ... el resto de tus funciones sigue igual ...

// --- NUEVA FUNCIÓN CENTRALIZADA ---
function actualizarBotonFinalizar() {
    const btnFinalizar = document.getElementById('btn-finalizar');
    if (!btnFinalizar) return;

    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    // Si hay productos, mostramos el botón. Si está vacío, lo ocultamos.
    // Esto preserva tu diseño HTML original.
    btnFinalizar.style.display = carrito.length > 0 ? "block" : "none";
}

function cargarCarrito() {
    const contenedor = document.getElementById('lista-carrito');
    const totalTxt = document.getElementById('gran-total');
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        contenedor.innerHTML = "<h3>Tu carrito está vacío.</h3>";
        totalTxt.innerText = "$0";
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
        totalTxt.innerText = `$${sumaTotal.toLocaleString()}`;
    }

    // Llamamos a la función que controla el botón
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
    const contenedor = document.querySelector('.card');
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    // CASO 1: Carrito vacío
    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <h2 style="margin-top:0; border-left: 5px solid #f4b400; padding-left: 15px;">MODIFICAR CARRITO</h2>
            <p style="text-align: center; color: #666; margin: 40px 0;">Aún no has agregado productos al carrito.</p>
        `;
        // Ocultamos el botón de finalizar que vive fuera de este contenedor
        actualizarBotonFinalizar();
        return; // Salimos de la función aquí para no dibujar nada más
    }

    // CASO 2: Carrito con productos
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

    // Aquí agregamos el botón de VACIAR CARRITO solo si hay productos
    htmlBase += `
        <div style="margin-top: 30px; display: flex; justify-content: space-between; align-items: center; border-top: 2px solid #f4b400; padding-top: 20px;">
            <div style="font-size: 20px; font-weight: 900;">Total: $${sumaTotal.toLocaleString()}</div>
            <div style="display: flex; gap: 10px;">
                <button class="btn-primary" onclick="vaciarCarrito()" style="background: #1f1f1f; color: #f4b400; padding: 10px 20px; border: none; cursor: pointer;">VACIAR CARRITO</button>
            </div>
        </div>
    `;

    contenedor.innerHTML = htmlBase;
    actualizarBotonFinalizar(); // Controla el botón de "FINALIZAR" (fuera de la card)
}

function cambiarCantidad(index, delta) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    if (carrito[index]) {
        carrito[index].cantidad += delta;
        if (carrito[index].cantidad < 1) carrito[index].cantidad = 1;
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

function renderizarResumenCargos() {
    const contenedorLista = document.querySelector('.card div[style*="font-size: 14px"]');
    const subtotalTxt = document.querySelector('.row:nth-child(1) span:nth-child(2)');
    const ivaTxt = document.querySelector('.row:nth-child(2) span:nth-child(2)');
    const totalTxt = document.querySelector('.row.total span:nth-child(2)');
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let subtotal = 0;
    let htmlProductos = '';

    carrito.forEach(p => {
        const lineaPrecio = p.precio * p.cantidad;
        subtotal += lineaPrecio;
        htmlProductos += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>${p.cantidad}x ${p.nombre}</span>
                <span>$${lineaPrecio.toLocaleString()}</span>
            </div>`;
    });

    const costoEnvio = 150;
    const iva = subtotal * 0.16;
    const totalFinal = subtotal + iva + costoEnvio;

    contenedorLista.innerHTML = htmlProductos;
    subtotalTxt.innerText = `$${subtotal.toLocaleString()}`;
    ivaTxt.innerText = `$${iva.toLocaleString()}`;
    totalTxt.innerText = `$${totalFinal.toLocaleString()}`;

    document.querySelector('.btn-primary').onclick = () => {
        alert("Procesando pago... ¡Compra exitosa en FerreClick!");
        localStorage.removeItem('carrito');
        window.location.href = '../articulos.html';
    };
}

function cargarDireccionesUsuario() {
    const contenedorDirecciones = document.querySelector('.card');
    let direcciones = JSON.parse(localStorage.getItem('direcciones_usuario')) || [];

    let htmlBase = `
        <h2 style="margin-top:0; border-bottom: 3px solid #f4b400; padding-bottom: 10px;">DIRECCIÓN DE ENTREGA</h2>
        <p style="color: #666; font-size: 14px; margin-bottom: 25px;">Selecciona dónde quieres recibir tus herramientas.</p>
        <div id="lista-direcciones-dinamica"></div>
        <button class="btn-add" onclick="mostrarFormularioDireccion()">+ AGREGAR NUEVA DIRECCIÓN</button>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
            <button onclick="window.history.back()" style="background: none; border: none; color: #666; font-weight: bold; cursor: pointer;">Cancelar</button>
            <button class="btn-primary" id="btn-continuar-pago" style="display:none;">CONTINUAR AL PAGO</button>
        </div>
    `;

    contenedorDirecciones.innerHTML = htmlBase;
    const listaDiv = document.getElementById('lista-direcciones-dinamica');
    const btnPago = document.getElementById('btn-continuar-pago');
    
    if (btnPago) {
        btnPago.onclick = () => { window.location.href = 'metodo_entrega.html'; };
    }

    if (direcciones.length > 0) {
        direcciones.forEach((dir, index) => {
            const activa = index === 0 ? 'active' : '';
            listaDiv.innerHTML += `
                <div class="address-card ${activa}" onclick="seleccionarDireccion(this)">
                    <div class="address-info">
                        <span class="address-tag">${dir.etiqueta}</span>
                        <div style="font-weight: bold; font-size: 16px;">${dir.nombre}</div>
                        <div>${dir.calle}</div>
                        <div>${dir.ciudad}, CP ${dir.cp}</div>
                        <div>Tel: ${dir.tel}</div>
                    </div>
                    <div class="status-check">${index === 0 ? '✓ SELECCIONADA' : '<button>Seleccionar</button>'}</div>
                </div>
            `;
        });
        btnPago.style.display = 'block';
    } else {
        listaDiv.innerHTML = `<p style="text-align:center; color:#999; margin-bottom:20px;">No tienes direcciones guardadas aún.</p>`;
        btnPago.style.display = 'none';
    }
}

function seleccionarDireccion(elemento) {
    document.querySelectorAll('.address-card').forEach(card => {
        card.classList.remove('active');
        card.querySelector('.status-check').innerHTML = '<button>Seleccionar</button>';
    });
    elemento.classList.add('active');
    elemento.querySelector('.status-check').innerHTML = '✓ SELECCIONADA';
    document.getElementById('btn-continuar-pago').style.display = 'block';
}

function mostrarFormularioDireccion() { window.location.href = 'nueva_direccion.html'; }

function guardarNuevaDireccion() {
    const nuevaDir = {
        etiqueta: "Nueva Dirección",
        nombre: document.getElementById('nombre_recibe').value,
        calle: document.getElementById('calle').value,
        estado: document.getElementById('estado').value,
        cp: document.getElementById('cp').value,
        telefono: document.getElementById('telefono').value
    };
    let direcciones = JSON.parse(localStorage.getItem('direcciones_usuario')) || [];
    direcciones.push(nuevaDir);
    localStorage.setItem('direcciones_usuario', JSON.stringify(direcciones));
    window.location.href = 'direccion_entrega.html';
}

function renderizarResumenAdministrador() {
    const contenedorProductos = document.getElementById('lista-productos');
    const tablaCalculos = document.getElementById('tabla-calculos');
    let productosSeleccionados = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (productosSeleccionados.length === 0) {
        contenedorProductos.innerHTML = `<p style="color: #888; font-style: italic; margin: 0;">No hay productos seleccionados en la orden.</p>`;
        if (tablaCalculos) tablaCalculos.style.display = 'none';
        return;
    }
    
    contenedorProductos.innerHTML = '';
    let subtotal = 0;
    productosSeleccionados.forEach(producto => {
        const importeProducto = producto.precio * producto.cantidad;
        subtotal += importeProducto;
        contenedorProductos.innerHTML += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>${producto.cantidad}x ${producto.nombre}</span>
                <span>$${importeProducto.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
        `;
    });
    
    const iva = subtotal * 0.16;
    const total = subtotal + iva;
    const subtotalTxt = document.getElementById('calculo-subtotal');
    const ivaTxt = document.getElementById('calculo-iva');
    const totalTxt = document.getElementById('calculo-total');
    
    if (subtotalTxt) subtotalTxt.innerText = `$${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (ivaTxt) ivaTxt.innerText = `$${iva.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (totalTxt) totalTxt.innerText = `$${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (tablaCalculos) tablaCalculos.style.display = 'block';
}

function refrescarTodoElCarrito() {
    if (document.getElementById('lista-carrito')) cargarCarrito();
    if (document.querySelector('.card')) renderizarEdicionCarrito();
}