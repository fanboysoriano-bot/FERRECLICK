// Dentro del evento DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Obtener datos de la sesión actual
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let usuario = JSON.parse(localStorage.getItem('usuario')) || { 
        nombre: "Usuario de Prueba", 
        correo: "cliente@ferreclick.com",
        direccion: "Av. Instituto Politécnico Nacional, CDMX" 
    };
    
    // 2. Generar el número de orden único que se usará en TODAS las pantallas
    const numAleatorio = Math.floor(1000 + Math.random() * 9000);
    const numeroOrden = `ORD-2026-${numAleatorio}`;

    // 3. Empaquetar TODO para los siguientes archivos
    const compraReal = {
        orden: numeroOrden,
        cliente: usuario.nombre,
        email: usuario.correo,
        direccion: usuario.direccion,
        articulos: carrito,
        total: (carrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0)) + 150, // Subtotal + Envío
        envio: 150,
        fecha: new Date().toLocaleDateString()
    };

    // GUARDAR: Esta es la única fuente de verdad para pedidos y rastreo
    localStorage.setItem('ultima_compra_ferreclick', JSON.stringify(compraReal));
    
    // Actualizar visualmente la pantalla de carga
    document.getElementById('ref-pago').innerText = numeroOrden;
});
