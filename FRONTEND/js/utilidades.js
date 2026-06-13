let countdownInterval;

function manejarIntentoFallido() {
    let intentos = parseInt(localStorage.getItem("intentosFerreClick") || 0);
    intentos++;
    localStorage.setItem("intentosFerreClick", intentos);

    if (intentos >= 5) {
        // Bloqueo por 15 minutos
        const tiempoDesbloqueo = Date.now() + (15 * 60 * 1000);
        localStorage.setItem("bloqueoHasta", tiempoDesbloqueo);
        mostrarPantallaBloqueo();
    } else {
        alert(`Credenciales incorrectas. Intento ${intentos} de 5.`);
    }
}

function mostrarPantallaBloqueo() {
    const modal = document.getElementById("modalBloqueo");
    const display = document.getElementById("timerBloqueo");
    
    if (!modal) return; // Si no existe el modal en este HTML, no hace nada
    modal.style.display = "flex";

    clearInterval(countdownInterval);
    
    countdownInterval = setInterval(() => {
        const ahora = Date.now();
        const limite = localStorage.getItem("bloqueoHasta");
        const diferencia = limite - ahora;

        if (diferencia <= 0) {
            clearInterval(countdownInterval);
            localStorage.removeItem("intentosFerreClick");
            localStorage.removeItem("bloqueoHasta");
            modal.style.display = "none";
            
            // IMPORTANTE: Recargar para habilitar inputs del login automáticamente
            location.reload(); 
            alert("Seguridad: El periodo de bloqueo ha finalizado.");
        } else {
            const min = Math.floor(diferencia / 60000);
            const seg = Math.floor((diferencia % 60000) / 1000);
            
            // Validamos que el display exista antes de asignarle texto
            if (display) {
                display.textContent = `${min}:${seg < 10 ? '0' : ''}${seg} min`;
            }
        }
    }, 1000);
}

// Verificar si el bloqueo persiste al recargar la página
document.addEventListener("DOMContentLoaded", () => {
    const bloqueo = localStorage.getItem("bloqueoHasta");
    if (bloqueo && Date.now() < bloqueo) {
        mostrarPantallaBloqueo();
    }
});
