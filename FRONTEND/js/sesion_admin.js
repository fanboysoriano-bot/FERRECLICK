document.getElementById('formRegistroAdmin').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Definimos la variable 'datos' AQUÍ, dentro de la función
    const datos = {
        nombre: document.getElementById('regNombre').value,
        correo: document.getElementById('regCorreo').value,
        rol: document.getElementById('regRol').value,
        id_fisico: document.getElementById('regFisID').value,
        password: document.getElementById('regPass').value,
        confirm: document.getElementById('regPassConfirm').value
    };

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
            // Aquí capturamos el error 400 que enviamos desde el servidor
            Swal.fire("Error", resultado.error || "No se pudo registrar", "error");
        }
    } catch (err) {
        Swal.fire("Error", "Fallo en la conexión", "error");
    }
});