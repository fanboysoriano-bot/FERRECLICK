function buscarProducto(){

    const input = document.getElementById("busqueda");
    const busqueda = input?.value.trim();

    if(!busqueda){
        alert("Ingrese un producto");
        return;
    }

    window.location.href = `productos/busqueda.html?buscar=${encodeURIComponent(busqueda)}`;
}
