document.addEventListener("DOMContentLoaded", () => {
    const formRegistro = document.getElementById("formRegistro");

    if (formRegistro) {
        formRegistro.addEventListener("submit", async (e) => {
            e.preventDefault();

            // 1. Captura de datos
            const datosUsuario = {
                nombre: document.getElementById("nombre").value.trim(),
                apellido_paterno: document.getElementById("apellidoPaterno").value.trim(),
                apellido_materno: document.getElementById("apellidoMaterno").value.trim(),
                email: document.getElementById("correo").value.trim(),
                telefono: document.getElementById("telefono").value.trim(),
                password: document.getElementById("password").value,
                confirmar: document.getElementById("confirmar").value
            };

            // 2. Validación de contraseñas
            if (datosUsuario.password !== datosUsuario.confirmar) {
                alert("Las contraseñas no coinciden.");
                return;
            }

            // 3. Envío al servidor
            // 3. Envío al servidor
            try {
                const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/registro', { 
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