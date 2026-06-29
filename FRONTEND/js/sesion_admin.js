document.getElementById('formRegistroAdmin').addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        nombre: document.getElementById('regNombre').value,
        correo: document.getElementById('regCorreo').value,
        rol: document.getElementById('regRol').value,
        id_fisico: document.getElementById('regFisID').value,
        password: document.getElementById('regPass').value,
        confirm: document.getElementById('regPassConfirm').value
    };

    // Validación de campos con la función externa
    if (!validarCaracteres(datos.nombre, 'nombre')) {
        Swal.fire("Error", "El nombre contiene caracteres no permitidos.", "warning");
        return;
    }
    if (!validarCaracteres(datos.id_fisico, 'id')) {
        Swal.fire("Error", "El ID Físico solo acepta letras y números.", "warning");
        return;
    }
    if (datos.password !== datos.confirm) {
        Swal.fire("Error", "Las contraseñas no coinciden", "error");
        return;
    }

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

// Tu nueva función validadora independiente
function validarCaracteres(texto, tipo) {
    const regexNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexID = /^[a-zA-Z0-9]+$/;
    return tipo === 'nombre' ? regexNombre.test(texto) : regexID.test(texto);
}