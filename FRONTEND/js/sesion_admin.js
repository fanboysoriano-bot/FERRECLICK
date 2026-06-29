// 1. Definimos la función validadora arriba o abajo, pero dentro del mismo archivo
function validarCaracteres(texto, tipo) {
    const regexNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexID = /^[a-zA-Z0-9]+$/;
    return tipo === 'nombre' ? regexNombre.test(texto) : regexID.test(texto);
}

// 2. Evento de registro
document.getElementById('formRegistroAdmin').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Obtenemos los valores
    const nombre = document.getElementById('regNombre').value;
    const id_fisico = document.getElementById('regFisID').value;
    const datos = {
        nombre: nombre,
        correo: document.getElementById('regCorreo').value,
        rol: document.getElementById('regRol').value,
        id_fisico: id_fisico,
        password: document.getElementById('regPass').value,
        confirm: document.getElementById('regPassConfirm').value
    };

    // Validaciones
    if (!validarCaracteres(nombre, 'nombre')) {
        Swal.fire("Error", "El nombre contiene caracteres no permitidos.", "warning");
        return; // Detiene la ejecución
    }
    
    if (!validarCaracteres(id_fisico, 'id')) {
        Swal.fire("Error", "El ID Físico solo acepta letras y números.", "warning");
        return; // Detiene la ejecución
    }

    if (datos.password !== datos.confirm) {
        Swal.fire("Error", "Las contraseñas no coinciden", "error");
        return;
    }

    // Si pasa todas las validaciones, enviamos
    try {
        const response = await fetch('/api/registro-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            Swal.fire("¡Éxito!", "Administrador registrado.", "success").then(() => {
                document.getElementById('formRegistroAdmin').reset();
            });
        } else {
            Swal.fire("Error", resultado.error || "No se pudo registrar", "error");
        }
    } catch (err) {
        Swal.fire("Error", "Fallo en la conexión", "error");
    }
});