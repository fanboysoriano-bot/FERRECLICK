document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formRegistroAdmin');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Obtener valores
        const nombre = document.getElementById('regNombre').value;
        const correo = document.getElementById('regCorreo').value;
        const rol = document.getElementById('regRol').value;
        const id_fisico = document.getElementById('regFisID').value;
        const pass = document.getElementById('regPass').value;
        const confirmPass = document.getElementById('regPassConfirm').value;

        // Validar contraseñas
        if (pass !== confirmPass) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Las contraseñas no coinciden'
            });
            return;
        }

        try {
            const response = await fetch('/api/registro-admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre, correo, rol, id_fisico, password: pass })
            });

            if (response.ok) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Administrador registrado correctamente'
                }).then(() => {
                    form.reset(); // Limpia el formulario
                });
            } else {
                Swal.fire('Error', 'No se pudo guardar el registro', 'error');
            }
        } catch (error) {
            console.error("Error:", error);
            Swal.fire('Error', 'Fallo en la conexión', 'error');
        }
    });
});
