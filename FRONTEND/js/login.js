document.addEventListener("DOMContentLoaded", () => {
    
    // --- 🛡️ VERIFICACIÓN DE BLOQUEO AL CARGAR ---
    const bloqueoHasta = localStorage.getItem("bloqueoHasta");
    if (bloqueoHasta && Date.now() < bloqueoHasta) {
        bloquearInterfaz();
        if (typeof mostrarPantallaBloqueo === "function") {
            mostrarPantallaBloqueo();
        }
        return; 
    }

    const form = document.getElementById("formLogin");
    const btnVolver = document.getElementById("btnVolver");
    const inputPassword = document.getElementById("loginPassword");
    const btnVerPassword = document.getElementById("verPasswordLogin");

    // --- 👁️ FUNCIONALIDAD: VER CONTRASEÑA ---
    if (btnVerPassword && inputPassword) {
        btnVerPassword.addEventListener("click", () => {
            if (inputPassword.type === "password") {
                inputPassword.type = "text";
                btnVerPassword.textContent = "Ocultar";
            } else {
                inputPassword.type = "password";
                btnVerPassword.textContent = "Ver";
            }
        });
    }

    // BOTÓN VOLVER
    if(btnVolver){
        btnVolver.addEventListener("click", () => {
            localStorage.removeItem("tipo"); 
            window.location.href = "../index.html";
        });
    }

    // SUBMIT DEL FORMULARIO (LOGICA REAL CON SERVIDOR)
    if(form){
        form.addEventListener("submit", async function(e){
            e.preventDefault();

            const correoInput = document.getElementById("loginCorreo").value.trim();
            const passwordInput = document.getElementById("loginPassword").value;
            
            try {
                const response = await fetch('/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: correoInput, password: passwordInput })
                });

                const result = await response.json();

                // ... dentro de tu bloque if (response.ok) en login.js
if (response.ok) {
    localStorage.removeItem("intentosFerreClick");
    localStorage.removeItem("bloqueoHasta");
    
    localStorage.setItem("tipo", "cliente"); 
    localStorage.setItem("usuarioActivo", result.nombre);
    
    // --- ESTA ES LA LÍNEA QUE TE PERMITIRÁ GUARDAR DIRECCIONES ---
    localStorage.setItem("id_usuario", result.id_usuario); 

    alert("Bienvenido a FerreClick");
    window.location.href = "../index.html";
                } else {
                    // Si el servidor responde error (401), manejamos el intento
                    alert(result.error);
                    manejarIntentoFallido();
                }
            } catch (err) {
                console.error("Error de conexión:", err);
                alert("No se pudo conectar con el servidor.");
            }
        });
    }
});

// --- FUNCIONES DE SEGURIDAD (SIN CAMBIOS) ---
function manejarIntentoFallido() {
    let intentos = parseInt(localStorage.getItem("intentosFerreClick") || 0);
    intentos++;
    localStorage.setItem("intentosFerreClick", intentos);

    if (intentos >= 5) {
        const tiempoDesbloqueo = Date.now() + (15 * 60 * 1000); 
        localStorage.setItem("bloqueoHasta", tiempoDesbloqueo);
        bloquearInterfaz();
    } else {
        alert(`Datos incorrectos. Intento ${intentos} de 5.`);
    }
}

function bloquearInterfaz() {
    const corr = document.getElementById("loginCorreo");
    const pass = document.getElementById("loginPassword");
    const btnVer = document.getElementById("verPasswordLogin");
    const btnSub = document.querySelector("#formLogin button[type='submit']");
    
    if(corr) corr.disabled = true;
    if(pass) pass.disabled = true;
    if(btnVer) btnVer.style.pointerEvents = "none"; 
    if(btnSub) btnSub.disabled = true;
}
// ======================================================
// LÓGICA ESPECÍFICA LOGIN ADMINISTRADOR
// ======================================================
async function ejecutarLoginAdmin() {
    const correo = document.getElementById("logCorreo").value.trim();
    const fisID = document.getElementById("logFisicoID").value.trim();
    const pass = document.getElementById("logPass").value;

    if (!correo || !fisID || !pass) {
        alert("Por favor, llena todos los campos.");
        return;
    }

    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/login_admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, fisID, pass }) 
        });

        const result = await response.json();

        if (response.ok) {    
localStorage.setItem("usuarioActivo", result.nombre);
localStorage.setItem("tipoSesion", "cliente");
            alert("Bienvenido, Administrador");
            window.location.href = "admin_dashboard.html"; // Asegúrate de que esta ruta sea la correcta
        } else {
            alert(result.error || "Credenciales incorrectas");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("No se pudo conectar con el servidor.");
    }
}