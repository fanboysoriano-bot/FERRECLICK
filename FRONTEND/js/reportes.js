// reportes.js
async function cargarModuloReportes() {
    const contenedor = document.getElementById('contenedor-reportes-interno');
    
    // Aquí puedes hacer un fetch para cargar el contenido si está en un archivo separado
    // O simplemente inicializar la lógica de botones
    console.log("Módulo de reportes cargado");
}

function toggleFullscreen() {
    const contenedor = document.getElementById('reportContent');
    contenedor.classList.toggle('fullscreen');
}

function exportarReporte() {
    window.print();
}