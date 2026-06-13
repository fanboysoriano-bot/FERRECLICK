// ============================================================
// CONTROL DE INTERFAZ (interfaz.js)
// ============================================================

function abrirMenu(){
    const sidebar = document.getElementById("sidebar");
    const overlay = document.querySelector(".overlay");

    if(sidebar) sidebar.classList.add("active");
    if(overlay) overlay.classList.add("active");
}

function cerrarMenu(){
    const sidebar = document.getElementById("sidebar");
    const overlay = document.querySelector(".overlay");

    if(sidebar) sidebar.classList.remove("active");
    if(overlay) overlay.classList.remove("active");
}
