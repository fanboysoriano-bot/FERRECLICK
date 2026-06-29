// Función validadora mejorada
function validarEntrada(texto, tipo) {
    const regexNombre = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexID = /^[a-zA-Z0-9]{1,5}$/;
    // 8+ caracteres, 1 may, 1 min, 1 num, 1 especial
    const regexPass = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

    if (tipo === 'nombre') return regexNombre.test(texto);
    if (tipo === 'id') return regexID.test(texto);
    if (tipo === 'password') return regexPass.test(texto);
    return true;
}

// Evento de registro
document.getElementById('formRegistroAdmin').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('regNombre').value;
    const id_fisico = document.getElementById('regFisID').value;
    const password = document.getElementById('regPass').value;
    const confirm = document.getElementById('regPassConfirm').value;

    // 1. Validaciones de formato
    if (!validarEntrada(nombre, 'nombre')) {
        Swal.fire("Error", "El nombre contiene caracteres no permitidos.", "warning");
        return;
    }
    
    if (!validarEntrada(id_fisico, 'id')) {
        Swal.fire("Error", "El ID Físico solo acepta letras y números.", "warning");
        return;
    }

    if (!validarEntrada(password, 'password')) {
        Swal.fire("Error", "La contraseña debe tener mínimo 8 caracteres, incluir mayúscula, minúscula, número y un carácter especial.", "warning");
        return;
    }

    if (password !== confirm) {
        Swal.fire("Error", "Las contraseñas no coinciden", "error");
        return;
    }

    // 2. Si todo es correcto, preparamos los datos
    const datos = {
        nombre: nombre,
        correo: document.getElementById('regCorreo').value,
        rol: document.getElementById('regRol').value,
        id_fisico: id_fisico,
        password: password
    };

    // 3. Envío al servidor
    try {
        const response = await fetch('/api/registro-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            Swal.fire("¡Éxito!", "Administrador registrado correctamente.", "success").then(() => {
                document.getElementById('formRegistroAdmin').reset();
            });
        } else {
            Swal.fire("Error", resultado.error || "No se pudo registrar", "error");
        }
    } catch (err) {
        Swal.fire("Error", "Fallo en la conexión con el servidor", "error");
    }
});