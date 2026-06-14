document.addEventListener("DOMContentLoaded", () => {
    const formRegistro = document.getElementById("formRegistro");

    if (formRegistro) {
        formRegistro.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Captura de datos
            const datosUsuario = {
                nombre: document.getElementById("nombre").value.trim(),
                apellido_paterno: document.getElementById("apellidoPaterno").value.trim(),
                apellido_materno: document.getElementById("apellidoMaterno").value.trim(),
                email: document.getElementById("correo").value.trim(),
                telefono: document.getElementById("telefono").value.trim(),
                password: document.getElementById("password").value,
                confirmar: document.getElementById("confirmar").value
            };

            if (datosUsuario.password !== datosUsuario.confirmar) {
                alert("Las contraseñas no coinciden.");
                return;
            }

            try {
                // Envío al servidor usando la URL completa
                // CAMBIA ESTO:
// const response = await fetch('http://localhost:3000/registro', { ... });

// POR ESTO:
const response = await fetch('/registro', { 
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosUsuario)
});
                const result = await response.json();
                
                if (response.ok) {
                    alert("¡Registro exitoso!");
                    window.location.href = "login.html";
                } else {
                    alert("Error: " + result.error);
                }
            } catch (err) {
                console.error("Error de conexión:", err);
                alert("No se pudo conectar con el servidor.");
            }
        });
    }
});