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

    if (contenedorLista) contenedorLista.innerHTML = htmlProductos;
    if (subtotalTxt) subtotalTxt.innerText = `$${subtotal.toLocaleString()}`;
    if (ivaTxt) ivaTxt.innerText = `$${iva.toLocaleString()}`;
    if (totalTxt) totalTxt.innerText = `$${totalFinal.toLocaleString()}`;

    // --- AQUÍ ELIMINÉ EL ALERT Y LA REDIRECCIÓN ANTIGUA ---
    // El botón ya se maneja con el ID 'btn-confirmar-pagar' al final del archivo
}

    const costoEnvio = 150;
    const iva = subtotal * 0.16;
    const totalFinal = subtotal + iva + costoEnvio;

    if (contenedorLista) contenedorLista.innerHTML = htmlProductos;
    if (subtotalTxt) subtotalTxt.innerText = `$${subtotal.toLocaleString()}`;
    if (ivaTxt) ivaTxt.innerText = `$${iva.toLocaleString()}`;
    if (totalTxt) totalTxt.innerText = `$${totalFinal.toLocaleString()}`;

    const btnPago = document.querySelector('.btn-primary');
    if (btnPago) {
        btnPago.onclick = () => {
            alert("Procesando pago... ¡Compra exitosa en FerreClick!");
            localStorage.removeItem('carrito');
            window.location.href = '../articulos.html';
        };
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
function seleccionarDireccion(elemento) {
    // Quitamos la clase 'active' de todas
    document.querySelectorAll('.address-card').forEach(card => {
        card.classList.remove('active');
        card.querySelector('.status-check').innerText = 'Seleccionar';
    });
    
    // Ponemos 'active' a la seleccionada
    elemento.classList.add('active');
    elemento.querySelector('.status-check').innerText = '✓ SELECCIONADA';
    
    // Opcional: Guardamos en localStorage cuál es la dirección actual
    localStorage.setItem('direccion_seleccionada', 'indice_aqui'); 
}

function mostrarFormularioDireccion() {
    window.location.href = 'nueva_direccion.html';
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
    if (document.getElementById('contenedor-edicion')) renderizarEdicionCarrito();
}
