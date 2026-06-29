document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formRegistroAdmin');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Obtenemos los elementos
        const elNombre = document.getElementById('regNombre');
        const elCorreo = document.getElementById('regCorreo');
        const elRol = document.getElementById('regRol');
        const elFisID = document.getElementById('regFisID');
        const elPass = document.getElementById('regPass');
        const elPassConfirm = document.getElementById('regPassConfirm');

        // Validación de existencia (para evitar el error "null")
        if (!elNombre || !elCorreo || !elRol || !elFisID || !elPass || !elPassConfirm) {
            console.error("Falta un campo en el HTML");
            return;
        }

        const nombre = elNombre.value;
        const correo = elCorreo.value;
        const rol = elRol.value;
        const id_fisico = elFisID.value;
        const pass = elPass.value;
        const passConfirm = elPassConfirm.value;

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
                form.reset();
            } else {
                Swal.fire('Error', 'No se pudo completar el registro', 'error');
            }
        } catch (error) {
            console.error("Error:", error);
        }
    });
});