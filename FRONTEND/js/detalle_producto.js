window.onload = async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (id) {
        try {
            // Ajusta la URL según el puerto que use tu server.js
            const res = await fetch(`http://localhost:3000/api/productos/${id}`);
            const p = await res.json();

            // Llenamos el HTML con los datos de la BD
            document.querySelector('h1').innerText = p.nombre;
            document.querySelector('.price-large').innerText = `$${p.precio}`;
            document.querySelector('.sku-label').innerText = `SKU: ${p.sku}`;
            document.querySelector('.description').innerHTML = `<b>Descripción:</b><br>${p.descripcion}`;
            
            if(p.imagen_url) {
                document.querySelector('.product-image-large').innerHTML = `<img src="${p.imagen_url}" style="max-width:100%; height:auto;">`;
            }
        } catch (err) {
            console.error("Error al cargar datos", err);
        }
    }
};
