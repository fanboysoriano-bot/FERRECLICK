// Variable global para almacenar el inventario completo desde la BD
let inventarioTotal = [];

// 1. Cargar productos desde la base de datos al iniciar
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Hacemos el fetch a la ruta que ya tienes en tu server.js
        const response = await fetch('/productos'); 
        if (!response.ok) throw new Error("Error al obtener productos");
        
        inventarioTotal = await response.json();
        
        // Una vez cargados, llenamos el menú
        llenarMenu();
    } catch (error) {
        console.error("Error al conectar con la BD:", error);
    }
});
async function confirmarRegistro() {
    const datosProducto = {
        nombre: document.getElementById('nombre').value,
        sku: document.getElementById('sku').value,
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('previewTotal').innerText), // Usamos el total calculado
        categoria: document.getElementById('categoria').value,
        descripcion: document.getElementById('descripcion').value,
        imagen_url: document.getElementById('imagen_url').value
    };

    const response = await fetch(`https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/productos/${datosProducto.sku}`, {
        method: 'PUT', // o POST si es nuevo
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosProducto)
    });

    if (response.ok) {
        alert("✅ Producto actualizado correctamente");
        await obtenerProductosDeBD(); // Refresca el menú automáticamente
    }
}

// Llenar el select con los productos
function llenarMenu() {
    const select = document.getElementById('select-productos');
    
    // Limpiamos solo para asegurar que no haya duplicados si se recarga
    select.innerHTML = '<option value="">-- Selecciona un producto de la lista --</option>';
    
    inventarioTotal.forEach(p => {
        const option = document.createElement('option');
        option.value = p.sku; // Usamos el SKU como identificador
        option.textContent = p.nombre; // El nombre es lo que el usuario ve
        select.appendChild(option);
    });
}

// 2. Llenar campos automáticamente al seleccionar
function cargarDatosProducto() {
    const skuSeleccionado = document.getElementById('select-productos').value;
    const p = inventarioTotal.find(prod => prod.sku === skuSeleccionado);

    if (p) {
        document.getElementById('nombre').value = p.nombre;
        document.getElementById('sku').value = p.sku;
        document.getElementById('categoria').value = p.categoria;
        document.getElementById('precio').value = p.precio;
        document.getElementById('stock').value = ""; // Limpiamos ingreso para que el usuario escriba
        document.getElementById('descripcion').value = p.descripcion;
        document.getElementById('imagen_url').value = p.imagen_url;
        
        // Actualizamos el stock base para el cálculo en tiempo real
        document.getElementById('stockActualDisplay').innerText = p.stock;
        actualizarCalculos(); 
    } else {
        reiniciarFormulario();
    }
}

// 3. Recálculo en tiempo real (basado en tu lógica original)
function actualizarCalculos() {
    const stockBaseActual = parseInt(document.getElementById('stockActualDisplay').innerText) || 0;
    const el = document.getElementById('stock');
    
    // Validar entrada
    el.value = el.value.replace(/[^0-9]/g, '');
    let ingreso = parseInt(el.value) || 0;

    document.getElementById('previewIngreso').innerText = ingreso;
    document.getElementById('previewTotal').innerText = stockBaseActual + ingreso;
}

// 4. Confirmar registro (Actualización a BD)
async function confirmarRegistro() {
    // Recogemos los valores de los inputs
    const datos = {
        nombre: document.getElementById('nombre').value,
        sku: document.getElementById('sku').value,
        categoria: document.getElementById('categoria').value,
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('previewTotal').innerText), // Usamos el stock calculado
        descripcion: document.getElementById('descripcion').value,
        imagen_url: document.getElementById('imagen_url').value
    };

    try {
        const response = await fetch('/api/actualizar-producto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (response.ok) {
            alert("✅ ¡Cambios guardados con éxito!");
            // Refrescamos el menú para ver los cambios
            await obtenerProductosDeBD();
        } else {
            alert("❌ Error al guardar en la base de datos");
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// 5. Reset
function reiniciarFormulario() {
    document.getElementById('select-productos').value = "";
    document.querySelectorAll('input').forEach(i => i.value = "");
    document.getElementById('stockActualDisplay').innerText = "0";
    document.getElementById('previewIngreso').innerText = "0";
    document.getElementById('previewTotal').innerText = "0";
}