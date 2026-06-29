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
            // ... dentro de tu fetch
const response = await fetch('/api/registro-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
});

const resultado = await response.json();

if (response.ok) {
    Swal.fire("¡Éxito!", "Administrador registrado.", "success").then(() => form.reset());
} else {
    // Aquí mostramos el mensaje de error que viene del servidor ("Este correo ya está registrado")
    Swal.fire("Error", resultado.error || "No se pudo registrar", "error");
}
        } catch (error) {
            console.error("Error:", error);
            Swal.fire('Error', 'Fallo en la conexión', 'error');
        }
    });
});
