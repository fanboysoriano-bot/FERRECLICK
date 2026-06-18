document.addEventListener("DOMContentLoaded", () => {
    const formAdmin = document.getElementById("formRegistroAdmin");
    
    if (formAdmin) {
        formAdmin.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const credenciales = {
                correo: document.getElementById("regCorreo").value.trim(),
                pass: document.getElementById("regPass").value.trim()
            };

            try {
                const response = await fetch('/api/registrar-admin', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(credenciales)
                });

                const result = await response.json();
                if (result.success) {
                    alert("✅ Acceso concedido como: " + result.rol);
                    // Aquí podrías guardar el rol en localStorage si lo necesitas
                    window.location.href = "../dashboard_admin.html"; // O a donde deban ir
                } else {
                    alert("❌ Error: " + result.error);
                }
            } catch (err) {
                alert("❌ Fallo en la comunicación.");
            }
        });
    }
});