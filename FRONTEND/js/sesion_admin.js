document.getElementById('formRegistroAdmin').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('regNombre').value;
    const correo = document.getElementById('regCorreo').value;
    const rol = document.getElementById('regRol').value;
    const id_fisico = document.getElementById('regFisID').value;
    const pass = document.getElementById('regPass').value;
    const passConfirm = document.getElementById('regPassConfirm').value;

    // Validación de contraseñas
    if (pass !== passConfirm) {
        Swal.fire('Error', 'Las contraseñas no coinciden', 'error');
        return;
    }

    try {
        const response = await fetch('/api/registro-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, correo, rol, id_fisico, password: pass })
        });

        if (response.ok) {
            Swal.fire('Éxito', 'Administrador registrado correctamente', 'success');
            document.getElementById('formRegistroAdmin').reset();
        } else {
            Swal.fire('Error', 'No se pudo completar el registro', 'error');
        }
    } catch (error) {
        console.error("Error:", error);
    }
});