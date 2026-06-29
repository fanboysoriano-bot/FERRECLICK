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
    const select = document.getElementById('select-productos');
    const skuSeleccionado = select.value;
    const inputSku = document.getElementById('sku'); // Asegúrate de que este ID exista en tu HTML

    if (skuSeleccionado === "nuevo") {
        // --- MODO CREACIÓN ---
        reiniciarFormulario(); 
        inputSku.disabled = false; // ¡Desbloqueado para escribir!
        inputSku.focus();
    } else {
        // --- MODO EDICIÓN ---
        const p = inventarioTotal.find(prod => prod.sku === skuSeleccionado);
        if (p) {
            document.getElementById('nombre').value = p.nombre;
            document.getElementById('categoria').value = p.categoria;
            document.getElementById('precio').value = p.precio;
            document.getElementById('stock').value = ""; // Limpiamos ingreso para edición
            document.getElementById('descripcion').value = p.descripcion;
            document.getElementById('imagen_url').value = p.imagen_url;
            
            // Actualizamos la base lógica
            document.getElementById('stockActualDisplay').innerText = p.stock;
            
            // ¡EL CANDADO!
            inputSku.value = p.sku;
            inputSku.disabled = true; // Bloqueado para proteger el ID
            
            actualizarCalculos();
        }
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
// NUEVA FUNCIÓN PARA PODER REUTILIZARLA
async function obtenerProductosDeBD() {
    try {
        const response = await fetch('/productos'); 
        if (!response.ok) throw new Error("Error al obtener productos");
        inventarioTotal = await response.json();
        llenarMenu(); // Actualiza el select
    } catch (error) {
        console.error("Error al actualizar productos:", error);
    }
}
async function confirmarRegistro() {
    // 1. Obtenemos los valores
    const nombre = document.getElementById('nombre').value.trim();
    const sku = document.getElementById('sku').value.trim();
    const categoria = document.getElementById('categoria').value;
    const precio = document.getElementById('precio').value;
    const stock = document.getElementById('previewTotal').innerText;
    const descripcion = document.getElementById('descripcion').value.trim();
    const imagen_url = document.getElementById('imagen_url').value.trim();

    // 2. Validación estricta: Todos obligatorios EXCEPTO imagen_url
    if (!nombre || !sku || !categoria || !precio || stock === "") {
        Swal.fire({
            icon: 'warning',
            title: 'Campos incompletos',
            text: 'Por favor, llena todos los campos obligatorios antes de continuar.'
        });
        return; 
    }

    // 3. Validación de precio negativo
    if (parseFloat(precio) < 0) {
        Swal.fire({
            icon: 'error',
            title: 'Error en precio',
            text: 'El precio no puede ser negativo.'
        });
        return;
    }

    // 4. Construimos el objeto
    const datos = {
        nombre: nombre,
        sku: sku,
        categoria: categoria,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        descripcion: descripcion,
        imagen_url: imagen_url || "Sin imagen"
    };

    try {
        const response = await fetch('/api/actualizar-producto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: 'Producto registrado exitosamente!',
                timer: 2000,
                showConfirmButton: false
            });
            await obtenerProductosDeBD();
            reiniciarFormulario();
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al guardar en la base de datos.'
            });
        }
    } catch (error) {
        console.error("Error:", error);
        Swal.fire({
            icon: 'error',
            title: 'Error crítico',
            text: 'No se pudo conectar con el servidor.'
        });
    }
}

// 5. Reset
function reiniciarFormulario() {
    // ... tu código de limpiar ...
    //NUEVO
    document.getElementById('sku').disabled = false; // Siempre habilitar al limpiar
    document.getElementById('sku').value = "";
}