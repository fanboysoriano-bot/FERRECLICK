function cargarResumenPedido() {
    const contenedor = document.getElementById("notificacionPedido");
    if (!contenedor) return;

    // 1. LEER EL PAQUETE DE DATOS REALES (Guardados en validando_pago.html)
    const datosRaw = localStorage.getItem("ultima_compra_ferreclick");
    
    // Si no hay datos, mostramos un error en lugar de pantalla en blanco
    if (!datosRaw) {
        contenedor.innerHTML = `
            <div class="card" style="text-align:center; padding:50px;">
                <h2>No se encontró información del pedido reciente.</h2>
                <a href="../index.html" class="btn-primary">Volver a la tienda</a>
            </div>`;
        return;
    }

    const datos = JSON.parse(datosRaw);
    
    // 2. Construcción de la lista de productos basada en la compra real
    let listaProductosHTML = "";
    if (datos.articulos && datos.articulos.length > 0) {
        datos.articulos.forEach(item => {
            const subtotalItem = item.precio * item.cantidad;
            listaProductosHTML += `
                <div class="item-row">
                    <span>${item.cantidad}x ${item.nombre}</span>
                    <b>$${subtotalItem.toLocaleString('es-MX', {minimumFractionDigits: 2})}</b>
                </div>`;
        });
    }

    // 3. Inyección del Mockup usando EXCLUSIVAMENTE el objeto 'datos'
    contenedor.innerHTML = `
        <div class="header">
            <div class="logo">FERRECLICK - NOTIFICACIONES</div>
            <div style="font-size: 12px; opacity: 0.8;">Para: ${datos.email}</div>
        </div>

        <div class="card">
            <div class="email-banner">
                <h1 style="margin:0; font-size: 24px;">¡Gracias por tu compra!</h1>
                <p style="margin: 5px 0 0 0; font-weight: bold;">Orden #${datos.orden} confirmada</p>
            </div>

            <div class="email-content">
                <p>Hola <b>${datos.cliente}</b>,</p>
                <p>Tu pedido ha sido procesado con éxito y pronto estará en camino. Aquí tienes el resumen de tu compra:</p>

                <div style="margin: 20px 0; background: #fafafa; padding: 15px; border-radius: 5px;">
                    ${listaProductosHTML}
                    
                    <div class="item-row" style="border:none; margin-top: 10px;">
                        <span>Envío</span>
                        <b>$${datos.envio.toFixed(2)}</b>
                    </div>
                    
                    <div class="item-row" style="border-top: 2px solid #f4b400; padding-top: 15px; font-size: 18px;">
                        <span>Total pagado:</span>
                        <b style="color: #1f1f1f;">$${datos.total.toLocaleString('es-MX', {minimumFractionDigits: 2})}</b>
                    </div>
                </div>

                <p style="font-size: 14px; color: #666;">
                    <b>Dirección de entrega:</b><br>
                    ${datos.direccion || "Dirección registrada en sucursal"}
                </p>

                <div style="text-align: center;">
                    <a href="../index.html" class="btn-primary">RASTREAR MI PEDIDO</a>
                </div>

                <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eee;">
                <p style="font-size: 11px; color: #999; text-align: center;">
                    Este es un correo automático para <b>${datos.email}</b>, por favor no respondas.<br>
                    &copy; 2026 FerreClick S.A. de C.V.
                </p>
            </div>
        </div>
    `;
}
function cargarResumenPedido() {
    const contenedor = document.getElementById("notificacionPedido");
    // Leer el paquete que guardamos en el paso anterior
    const datos = JSON.parse(localStorage.getItem('ultima_compra_ferreclick'));

    if (!datos) return;

    // Generar las filas de productos dinámicamente
    let filasHTML = datos.articulos.map(item => `
        <div class="item-row">
            <span>${item.cantidad}x ${item.nombre}</span>
            <b>$${(item.precio * item.cantidad).toFixed(2)}</b>
        </div>
    `).join('');

    // Inyectar en el HTML
    contenedor.innerHTML = `
        <div class="email-banner">
            <h1 style="margin:0;">¡Gracias por tu compra!</h1>
            <p>Orden #<b>${datos.orden}</b> confirmada</p>
        </div>
        <div class="email-content">
            <p>Hola <b>${datos.cliente}</b>,</p>
            ${filasHTML}
            <div class="item-row"><span>Envío</span><b>$${datos.envio.toFixed(2)}</b></div>
            <div class="item-row" style="border-top: 2px solid #f4b400;">
                <span>Total pagado:</span><b>$${datos.total.toFixed(2)}</b>
            </div>
            <p style="font-size: 13px; color: #666;">Entrega en: ${datos.direccion}</p>
        </div>
    `;
}