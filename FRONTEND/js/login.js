document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 🛠️ INYECCIÓN DE USUARIO DE PRUEBA
    // ==========================================
    const usuarioExistente = localStorage.getItem("usuario");
    if (!usuarioExistente) {
        const usuarioPrueba = {
            nombre: "Usuario de Prueba",
            correo: "test@ferreclick.com",
            password: "123"
        };
        localStorage.setItem("usuario", JSON.stringify(usuarioPrueba));
        console.log("✅ Usuario de prueba listo: test@ferreclick.com / 123");
    }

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

    // BOTÓN VOLVER (Corregido: Solo redirige, NO crea sesión)
    if(btnVolver){
        btnVolver.addEventListener("click", () => {
            // Aseguramos que la sesión esté limpia si decide volver sin loguearse
            localStorage.removeItem("tipo"); 
            window.location.href = "../index.html";
        });
    }

    // SUBMIT DEL FORMULARIO
    if(form){
        form.addEventListener("submit", function(e){
            e.preventDefault();

            const correoInput = document.getElementById("loginCorreo").value.trim();
            const passwordInput = document.getElementById("loginPassword").value;
            
            const usuarioGuardado = localStorage.getItem("usuario");
            const datos = JSON.parse(usuarioGuardado);

            // 🔐 VALIDAR CREDENCIALES
            if(correoInput === datos.correo && passwordInput === datos.password){
                localStorage.removeItem("intentosFerreClick");
                localStorage.removeItem("bloqueoHasta");
                
                // --- 🔑 ÚNICO LUGAR DONDE SE CREA LA SESIÓN ---
                // Si el usuario no llega aquí, el index lo rebotará
                localStorage.setItem("tipo", "cliente"); 
                localStorage.setItem("usuarioActivo", datos.nombre);

                alert("Bienvenido a FerreClick");
                window.location.href = "../index.html";
            } else {
                // Si falla, borramos cualquier rastro de sesión vieja por seguridad
                localStorage.removeItem("tipo");
                manejarIntentoFallido();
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
        if (typeof mostrarPantallaBloqueo === "function") {
            mostrarPantallaBloqueo();
        }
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
