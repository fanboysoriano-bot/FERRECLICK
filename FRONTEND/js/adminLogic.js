// adminLogic.js - Lógica exclusiva para administradores
document.addEventListener("DOMContentLoaded", () => {
    const formAdmin = document.getElementById("formRegistroAdmin");
    
    if (formAdmin) {
        formAdmin.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const adminData = {
                nombre: document.getElementById("regNombre").value.trim(),
                correo: document.getElementById("regCorreo").value.trim(),
                puesto: document.getElementById("regRol").value,
                pass: document.getElementById("regPass").value.trim()
            };

            try {
                const response = await fetch('/api/registrar-admin', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(adminData)
                });

                const result = await response.json();
                if (result.success) {
                    alert("✅ REGISTRO EXITOSO: " + result.idAsignado);
                    window.location.href = "../index.html";
                } else {
                    alert("❌ Error: " + result.error);
                }
            } catch (err) {
                alert("❌ Fallo en la comunicación con el servidor.");
            }
        });
    }
});