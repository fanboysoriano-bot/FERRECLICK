document.addEventListener('DOMContentLoaded', () => {
    cargarCarrito();
});

function cargarCarrito() {
    const contenedor = document.getElementById('lista-carrito');
    const totalTxt = document.getElementById('gran-total');
    const btnFinalizar = document.getElementById('btn-finalizar');
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        contenedor.innerHTML = "<h3>Tu carrito está vacío.</h3>";
        totalTxt.innerText = "$0";
        
        if (btnFinalizar) {
            btnFinalizar.innerText = "CONTINUAR COMPRA"; // Nombre inicial
            btnFinalizar.disabled = true;                // Deshabilitado
            btnFinalizar.style.opacity = "0.5";
            btnFinalizar.style.cursor = "not-allowed";
        }
        return;
    }
    // Si hay productos, renderizamos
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

    // Actualizar total
    totalTxt.innerText = `$${sumaTotal.toLocaleString()}`;

    // Habilitar el botón si hay productos
    if (btnFinalizar) {
    btnFinalizar.innerText = "CONTINUAR COMPRA";
    btnFinalizar.className = "btn-primary"; // <--- RESTAURA TU CLASE ORIGINAL AQUÍ
    btnFinalizar.disabled = (carrito.length === 0);
    // ...
}
}

function eliminarDelCarrito(index) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carrito.splice(index, 1); 
    localStorage.setItem('carrito', JSON.stringify(carrito));
    
    // Llamamos a la función que refresca todas las vistas
    refrescarTodoElCarrito(); 

    // Mantenemos la lógica del botón
    const btnFinalizar = document.getElementById('btn-finalizar');
    const carritoActualizado = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (btnFinalizar) {
        btnFinalizar.disabled = (carritoActualizado.length === 0);
        btnFinalizar.style.opacity = (carritoActualizado.length === 0) ? "0.5" : "1";
    }
}

function finalizarCompra() {
    alert("¡Gracias por tu compra en FerreClick! Tu pedido está en camino.");
    localStorage.removeItem('carrito'); // Limpiamos el carrito
    window.location.href = '../articulos.html';
}

// Función para mostrar los productos en la interfaz de edición
function renderizarEdicionCarrito() {
    const contenedor = document.querySelector('.card');
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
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
            <div style="display: flex; gap: 10px;">
                <button class="btn-primary" onclick="vaciarCarrito()" style="background: #1f1f1f; color: #f4b400;">VACIAR CARRITO</button>
            </div>
        </div>
    `;

    contenedor.innerHTML = htmlBase;

    // Lógica para deshabilitar el botón que vive en tu HTML
    // ... (dentro de renderizarEdicionCarrito, al final)

    // Lógica para Ocultar/Mostrar el botón
    const btnFinalizar = document.getElementById('btn-finalizar');

if (btnFinalizar) {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        // Estado vacío: Deshabilitado
        btnFinalizar.disabled = true;
        btnFinalizar.style.opacity = "0.5"; 
        btnFinalizar.style.cursor = "not-allowed";
    } else {
        // Estado con productos: Habilitado (restauramos el estilo original)
        btnFinalizar.disabled = false;
        btnFinalizar.style.opacity = "1";
        btnFinalizar.style.cursor = "pointer";
    }
}
}

// Función para aumentar o disminuir cantidad
function cambiarCantidad(index, delta) {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    if (carrito[index]) {
        carrito[index].cantidad += delta;
        if (carrito[index].cantidad < 1) carrito[index].cantidad = 1;
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        
        // REFRESCAR TODO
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

    // Cálculos
    const costoEnvio = 150;
    const iva = subtotal * 0.16;
    const totalFinal = subtotal + iva + costoEnvio;

    // Inyectar en el HTML
    contenedorLista.innerHTML = htmlProductos;
    subtotalTxt.innerText = `$${subtotal.toLocaleString()}`;
    ivaTxt.innerText = `$${iva.toLocaleString()}`;
    totalTxt.innerText = `$${totalFinal.toLocaleString()}`;

    // Configurar el botón final
    document.querySelector('.btn-primary').onclick = () => {
        alert("Procesando pago... ¡Compra exitosa en FerreClick!");
        localStorage.removeItem('carrito');
        window.location.href = '../articulos.html';
    };
}

function cargarDireccionesUsuario() {
    const contenedorDirecciones = document.querySelector('.card');
    // Intentamos obtener direcciones del almacenamiento local
    let direcciones = JSON.parse(localStorage.getItem('direcciones_usuario')) || [];

    // Estructura base de la interfaz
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
        btnPago.onclick = () => {
            window.location.href = 'metodo_entrega.html';
        };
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

function mostrarFormularioDireccion() {
    window.location.href = 'nueva_direccion.html';
}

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


/* ==========================================================================
   NUEVA FUNCIÓN: LOGICA DINÁMICA PARA EL PANEL DE ADMINISTRADOR
   ========================================================================== */
function renderizarResumenAdministrador() {
    const contenedorProductos = document.getElementById('lista-productos');
    const tablaCalculos = document.getElementById('tabla-calculos');
    
    // Usamos el carrito actual (puedes cambiarlo después por 'orden_admin')
    let productosSeleccionados = JSON.parse(localStorage.getItem('carrito')) || [];
    
    // Si no hay productos seleccionados aún
    if (productosSeleccionados.length === 0) {
        contenedorProductos.innerHTML = `<p style="color: #888; font-style: italic; margin: 0;">No hay productos seleccionados en la orden.</p>`;
        if (tablaCalculos) tablaCalculos.style.display = 'none';
        return;
    }
    
    // Si hay productos, limpiamos y renderizamos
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
    
    // Cálculos de impuestos
    const iva = subtotal * 0.16;
    const total = subtotal + iva;
    
    // Asignar los valores a la tabla de cálculos
    const subtotalTxt = document.getElementById('calculo-subtotal');
    const ivaTxt = document.getElementById('calculo-iva');
    const totalTxt = document.getElementById('calculo-total');
    
    if (subtotalTxt) subtotalTxt.innerText = `$${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (ivaTxt) ivaTxt.innerText = `$${iva.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    if (totalTxt) totalTxt.innerText = `$${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    
    // Hacer visible la tabla de cálculos
    if (tablaCalculos) tablaCalculos.style.display = 'block';
}
function refrescarTodoElCarrito() {
    // Si estás en la página de listado (carrito.html)
    if (document.getElementById('lista-carrito')) {
        cargarCarrito();
    }
    // Si estás en la página de edición (modificar_carrito.html)
    if (document.querySelector('.card')) {
        renderizarEdicionCarrito();
    }
}