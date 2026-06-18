document.addEventListener("DOMContentLoaded", () => {
    // --- 🛡️ VERIFICACIÓN DE BLOQUEO AL CARGAR ---
    const bloqueoHasta = localStorage.getItem("bloqueoHasta");
    if (bloqueoHasta && Date.now() < bloqueoHasta) {
        bloquearInterfaz();
        return; // Detiene el resto del script si está bloqueado
    }

    // --- ELEMENTOS ---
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
    if (btnVolver) {
        btnVolver.addEventListener("click", () => {
            localStorage.removeItem("tipo");
            window.location.href = "../index.html";
        });
    }

    // SUBMIT DEL FORMULARIO
    if (form) {
        form.addEventListener("submit", async function (e) {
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

                if (response.ok) {
                    localStorage.removeItem("intentosFerreClick");
                    localStorage.removeItem("bloqueoHasta");
                    localStorage.setItem("tipo", "cliente");
                    localStorage.setItem("usuarioActivo", result.nombre);
                    alert("Bienvenido a FerreClick");
                    window.location.href = "../index.html";
                } else {
                    alert(result.error);
                    manejarIntentoFallido();
                }
            } catch (err) {
                console.error("Error:", err);
                alert("No se pudo conectar con el servidor.");
            }
        });
    }
});

// --- FUNCIONES DE SEGURIDAD ---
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
    const form = document.getElementById("formLogin");
    const divBloqueo = document.getElementById("interfazBloqueo");

    if (form) form.style.display = "none";
    if (divBloqueo) {
        divBloqueo.style.display = "block";
        iniciarContador();
    }
}

function iniciarContador() {
    const display = document.getElementById("contadorDisplay");
    const bloqueoHasta = parseInt(localStorage.getItem("bloqueoHasta"));

    const intervalo = setInterval(() => {
        const ahora = Date.now();
        const distancia = bloqueoHasta - ahora;

        if (distancia < 0) {
            clearInterval(intervalo);
            localStorage.removeItem("bloqueoHasta");
            localStorage.removeItem("intentosFerreClick");
            location.reload(); 
            return;
        }

        const minutos = Math.floor((distancia % (1000 * 60 * 60)) / (1000 * 60));
        const segundos = Math.floor((distancia % (1000 * 60)) / 1000);
        if (display) {
            display.textContent = `${minutos}:${segundos < 10 ? '0' + segundos : segundos} min`;
        }
    }, 1000);
}