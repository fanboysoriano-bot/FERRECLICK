document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/api/dashboard-stats');
        
        if (!response.ok) throw new Error("Error en la respuesta del servidor");
        
        const data = await response.json();
        
        // --- 1. Llenar la Tabla de Stock ---
        const tbody = document.getElementById('tabla-stock-body');
        
        // Comprobamos que el elemento exista antes de hacer nada
        if (tbody && data.productos) {
            tbody.innerHTML = data.productos.map(p => {
                // Lógica de estado
                let clase = '', texto = '';
                if (p.stock < 5) { clase = 'critico'; texto = 'CRÍTICO'; }
                else if (p.stock <= 10) { clase = 'bajo'; texto = 'BAJO'; }
                else if (p.stock <= 20) { clase = 'mediano'; texto = 'MEDIANO'; }
                else { clase = 'alto'; texto = 'ALTO'; }

                return `
                    <tr>
                        <td>${p.nombre}</td>
                        <td>${p.stock}</td>
                        <td><span class="tag ${clase}">${texto}</span></td>
                    </tr>
                `;
            }).join('');
        } else {
            console.error("No se encontró el elemento tabla-stock-body o no hay datos");
        }

    } catch (error) {
        console.error("Error al cargar dashboard:", error);
    }
});