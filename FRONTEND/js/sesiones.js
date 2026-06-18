// ======================================================
// 1. GESTIÓN DE MODALES Y NAVEGACIÓN (GLOBALES)
// ======================================================

function abrirModalLogin() {
    const modal = document.getElementById('modalLogin');
    if (modal) modal.style.display = 'flex';
    else window.location.href = window.location.pathname.includes('/usuario/') ? 'pre_login.html' : 'usuario/pre_login.html';
}

function cerrarModalLogin() {
    const modal = document.getElementById('modalLogin');
    if (modal) modal.style.display = 'none';
}

function abrirModalRegistro() {
    const modal = document.getElementById('modalRol');
    if (modal) modal.style.display = 'flex';
    else window.location.href = window.location.pathname.includes('/usuario/') ? 'pre_login.html' : 'usuario/pre_login.html';
}

function cerrarModalRegistro() {
    const modal = document.getElementById('modalRol');
    if (modal) modal.style.display = 'none';
}

function togglePanel() {
    const panel = document.getElementById("panelUsuario");
    if (panel) panel.style.display = (panel.style.display === "none" || panel.style.display === "") ? "block" : "none";
}

function cerrarSesion() {
    const modal = document.getElementById('modalRF04');
    if (modal) modal.style.display = 'flex';
    else ejecutarSalidaDefinitiva();
}

function ejecutarSalidaDefinitiva() {
    localStorage.clear();
    const path = window.location.pathname.includes('/usuario/') ? '../index.html' : 'index.html';
    window.location.href = path;
}

function cerrarConfirmacionSalida() {
    const modal = document.getElementById('modalRF04');
    if (modal) modal.style.display = 'none';
}

// ======================================================
// 2. LÓGICA DE INICIO, RENDERIZADO Y EVENTOS (UNIFICADO)
// ======================================================
document.addEventListener("DOMContentLoaded", () => {
    // --- RENDERIZADO DE INTERFAZ ---
    const contenedor = document.getElementById("userActions");
    const usuarioRaw = localStorage.getItem("usuario");
    const tipoSesion = localStorage.getItem("tipoSesion");

    if (contenedor) {
        if (usuarioRaw) {
            const user = JSON.parse(usuarioRaw);
            const inicial = (user.nombre || "U").charAt(0).toUpperCase();
            
            const htmlCarrito = (tipoSesion === 'admin') ? '' : `
                <button onclick="window.location.href='usuario/carrito.html'" 
                        style="background:#f3b333; border:none; padding:10px; border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:5px; font-weight:bold;">
                    <span style="font-size:18px;">🛒</span>
                    <span id="cartCount" style="background:black; color:white; padding:2px 6px; border-radius:50%; font-size:12px;">0</span>
                </button>`;

            // AQUÍ ESTÁ EL BOTÓN DE PEDIDOS
            const botonPedidos = (tipoSesion === 'cliente') ? `
                <button onclick="window.location.href='usuario/pedidos.html'" 
                        style="width:100%; background:white; border:2px solid #f3b333; padding:10px; border-radius:8px; cursor:pointer; font-weight:bold; margin-bottom:10px; display:flex; align-items:center; justify-content:center; gap:8px;">
                    📦 MIS PEDIDOS
                </button>` : '';

            contenedor.innerHTML = `
                <div style="display:flex; align-items:center; gap:15px; position:relative;">
                    ${htmlCarrito}
                    <div id="circuloPerfil" onclick="togglePanel()" 
                         style="background:#f3b333; color:black; width:42px; height:42px; border-radius:50%; 
                         display:flex; align-items:center; justify-content:center; cursor:pointer; font-weight:bold; border:2px solid #000;">
                        ${inicial}
                    </div>
                    <div id="panelUsuario" style="display:none; position:absolute; right:0; top:55px; background:white; padding:20px; 
                         border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.2); z-index:2000; min-width:220px; border:1px solid #eee;">
                        <p style="margin-bottom:5px; color:#333; font-size:14px;">Usuario Activo:</p>
                        <p style="margin-bottom:15px; color:#000; font-weight:bold; font-size:16px;">${user.nombre}</p>
                        <hr style="margin-bottom:15px; opacity:0.2;">
                        ${botonPedidos}
                        <button onclick="cerrarSesion()" style="width:100%; background:#f3b333; border:none; padding:10px; border-radius:8px; cursor:pointer; font-weight:bold;">CERRAR SESIÓN</button>
                    </div>
                </div>`;
        } else {
            contenedor.innerHTML = `
                <button class="btn-login" onclick="abrirModalLogin()">Iniciar Sesión</button>
                <button class="btn-register" onclick="abrirModalRegistro()">Registrarse</button>
            `;
        }
    }

    // --- EVENTOS DE CIERRE (RF-04) ---
    const btnConfirmar = document.getElementById("btnConfirmarSalida");
    if (btnConfirmar) {
        btnConfirmar.addEventListener("click", ejecutarSalidaDefinitiva);
    }
});

// ======================================================
// 3. LÓGICA DE REGISTRO Y LOGIN
// ======================================================

// Formulario Registro Cliente
const formRegistro = document.getElementById("formRegistro");
if (formRegistro) {
    formRegistro.addEventListener("submit", async (e) => {
        e.preventDefault();

        const datos = {
            nombre: document.getElementById("nombre").value.trim(),
            apellido_paterno: document.getElementById("apellidoPaterno").value.trim(),
            apellido_materno: document.getElementById("apellidoMaterno").value.trim(),
            email: document.getElementById("correo").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            password: document.getElementById("password").value
        };

        // 1. Validación: Campos obligatorios vacíos
        if (!datos.nombre || !datos.email || !datos.telefono || !datos.password) {
            Swal.fire({
                title: 'Campos Incompletos',
                text: 'Por favor, llena todos los campos obligatorios antes de continuar.',
                icon: 'warning',
                confirmButtonColor: '#f3b333'
            });
            return;
        }

        // 2. Validación: Teléfono debe tener exactamente 10 dígitos
        if (datos.telefono.length !== 10 || !/^\d+$/.test(datos.telefono)) {
            Swal.fire({
                title: 'Teléfono Inválido',
                text: 'El número debe tener exactamente 10 dígitos numéricos.',
                icon: 'warning',
                confirmButtonColor: '#f3b333'
            });
            return;
        }
        // 2.5 Validación: Contraseñas (Estricta)
const password = document.getElementById("password").value;
const confirmar = document.getElementById("confirmar").value;

// Regex: Mínimo 8, 1 mayús, 1 minús, 1 número, 1 especial
const regexEstricta = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

// Primero: Verificar coincidencia
if (password !== confirmar) {
    Swal.fire({ 
        title: 'Error', 
        text: 'Las contraseñas no coinciden.', 
        icon: 'error',
        confirmButtonColor: '#000000'
    });
    return; // Detiene todo
}

// Segundo: Verificar estructura ESTRICTA
if (!regexEstricta.test(password)) {
    Swal.fire({ 
        title: 'Contraseña no válida', 
        text: 'Debe tener al menos 8 caracteres, incluir una mayúscula, una minúscula, un número y un carácter especial.', 
        icon: 'warning',
        confirmButtonColor: '#f3b333'
    });
    return; // Detiene todo si no cumple
}
        // 3. Si todo está bien, continuamos con el registro
        try {
            const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/registro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });

            const result = await response.json();

            if (response.ok) {
                localStorage.setItem("usuario", JSON.stringify({ nombre: datos.nombre }));
                localStorage.setItem("tipoSesion", "cliente");

                Swal.fire({
                    title: '¡Registro Exitoso!',
                    text: 'Bienvenido a FerreClick',
                    icon: 'success',
                    confirmButtonColor: '#f3b333',
                    confirmButtonText: 'Ir al inicio'
                }).then(() => {
                    window.location.href = "../index.html";
                });
            } else {
                Swal.fire({
                    title: 'Error',
                    text: result.error || "Ocurrió un problema al registrar.",
                    icon: 'error',
                    confirmButtonColor: '#000000'
                });
            }
        } catch (error) {
            console.error("Error:", error);
            Swal.fire({
                title: 'Error de conexión',
                text: 'Intenta nuevamente más tarde.',
                icon: 'error'
            });
        }
    });
}

// Login Administrador
window.ejecutarLoginAdmin = function() {
    const adminData = {
        correo: document.getElementById("logCorreo").value.trim(),
        sysID: document.getElementById("logSystemID").value.trim(),
        fisID: document.getElementById("logFisicoID").value.trim(),
        pass: document.getElementById("logPass").value
    };

    if (adminData.sysID === "G001" && adminData.pass === "admin123") {
        localStorage.setItem("usuario", JSON.stringify({ nombre: "Administrador General", correo: adminData.correo }));
        localStorage.setItem("tipoSesion", "admin");

        // AQUÍ ESTÁ LA MAGIA ESTÉTICA
        Swal.fire({
            title: '¡Acceso Administrativo Concedido!',
            text: 'Bienvenido, Administrador',
            icon: 'success',
            confirmButtonColor: '#f3b333',
            confirmButtonText: 'Continuar'
        }).then(() => {
            window.location.href = "../index.html";
        });

    } else {
        // También puedes poner una alerta bonita para error
        Swal.fire({
            title: 'Error',
            text: 'Credenciales incorrectas.',
            icon: 'error',
            confirmButtonColor: '#000',
            confirmButtonText: 'Reintentar'
        });
    }
};

// Lógica de ver contraseña (Global)
document.addEventListener("click", (e) => {
    if (e.target && (e.target.id === "btnVerPass" || e.target.id === "btnVerRegAdmin" || e.target.id === "btnVerLogAdmin")) {
        const input = document.getElementById("logPass") || document.getElementById("password") || document.getElementById("regPass");
        if (input) {
            const esPassword = input.type === "password";
            input.type = esPassword ? "text" : "password";
            e.target.textContent = esPassword ? "Ocultar" : "Ver";
            e.target.style.background = esPassword ? "#ccc" : "#f3b333";
        }
    }
});
    // ======================================================
    // 4. LÓGICA DE LOGIN ADMINISTRADOR (4 VALIDACIONES)
    // ======================================================
    // Esta función ahora será para REGISTRAR al admin
window.registrarAdmin = async function() {
    const adminData = {
        nombre: document.getElementById("nombre").value.trim(),
        puesto: document.getElementById("selectPuesto").value,
        correo: document.getElementById("logCorreo").value.trim(),
        pass: document.getElementById("logPass").value,
        idFisico: document.getElementById("idFisico").value.trim() // <--- Agrega esta línea
    };

    // Validación actualizada
    if (!adminData.nombre || !adminData.correo || !adminData.pass || !adminData.idFisico) {
        Swal.fire("Error", "Todos los campos, incluyendo el ID Físico, son obligatorios.", "error");
        return;
    }

    try {
        // Asegúrate de usar la URL relativa para que funcione tanto en local como en Azure
        const response = await fetch('/registro-admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(adminData)
        });

        const result = await response.json();

        if (response.ok) {
            Swal.fire({
                title: '¡Registro Exitoso!',
                html: `Se ha registrado a <b>${adminData.nombre}</b>.<br>ID de sistema generado: <b>${result.idAsignado}</b>.`,
                icon: 'success',
                confirmButtonColor: '#f3b333'
            }).then(() => {
                window.location.href = "../login_admin.html";
            });
        } else {
            Swal.fire("Error", result.error || "No se pudo registrar.", "error");
        }
    } catch (error) {
        console.error("Error:", error);
        Swal.fire("Error", "Problema de conexión con el servidor.", "error");
    }
};

    // ======================================================
    // 5. LÓGICA BOTÓN VER CONTRASEÑA
    // ======================================================
    const btnVer = document.getElementById("btnVerPass");
    if (btnVer) {
        btnVer.addEventListener("click", function() {
            const input = document.getElementById("logPass") || document.getElementById("password") || document.getElementById("logPassAdmin");
            if (input) {
                const esPassword = input.type === "password";
                input.type = esPassword ? "text" : "password";
                this.textContent = esPassword ? "Ocultar" : "Ver";
                this.style.background = esPassword ? "#ccc" : "#f3b333";
            }
        });
    }

document.addEventListener("DOMContentLoaded", () => {
    const formAdmin = document.getElementById("formRegistroAdmin");

    if (formAdmin) {
        formAdmin.addEventListener("submit", function(e) {
            e.preventDefault();

            const correo = document.getElementById("regCorreo").value.trim();
            const pass = document.getElementById("regPass").value;
            const nombre = document.getElementById("regNombre").value.trim();
            const fisID = document.getElementById("regFisID").value.trim();

            // 1. LISTA DE CREDENCIALES OFICIALES
            const credenciales = {
                "ferreclick@empresa.com": "FC_Master2026!",
                "sucursal.ferreclick@empresa.com": "FC_Sucursal2026*",
                "gerente.ferreclick@empresa.com": "FC_Gerencia2026#"
            };

            // 2. VALIDACIÓN DE SEGURIDAD
            if (!credenciales[correo]) {
                alert("⚠️ El correo ingresado no es una cuenta oficial autorizada.");
                return;
            }

            if (pass !== credenciales[correo]) {
                alert("⚠️ La contraseña no corresponde al correo oficial asignado.");
                return;
            }

            // 3. GENERACIÓN DE ID DE SISTEMA (Solo si pasó las validaciones)
            const sysID = "G" + Math.floor(100 + Math.random() * 900);

            const adminData = {
                nombre: nombre,
                correo: correo,
                fisID: fisID,
                sysID: sysID,
                pass: pass,
                tipoSesion: "admin"
            };

            // 4. PERSISTENCIA
            localStorage.setItem("usuario", JSON.stringify(adminData));
            localStorage.setItem("tipoSesion", "admin");

            alert(`✅ REGISTRO EXITOSO\n\nBienvenido: ${nombre}\nID DE SISTEMA GENERADO: ${sysID}\n\nUse este ID para sus próximos inicios de sesión.`);
            window.location.href = "../index.html";
        });
    }
});

// --- LÓGICA PARA VISUALIZAR CONTRASEÑA EN REGISTRO ADMIN ---
const btnVerAdmin = document.getElementById("btnVerRegAdmin");
if (btnVerAdmin) {
    btnVerAdmin.addEventListener("click", function() {
        const inputPass = document.getElementById("regPass");
        if (inputPass) {
            const esPassword = inputPass.type === "password";
            // Cambiamos el tipo de input
            inputPass.type = esPassword ? "text" : "password";
            // Cambiamos el texto del botón
            this.textContent = esPassword ? "Ocultar" : "Ver";
            // Opcional: Cambiamos el color para dar feedback visual
            this.style.background = esPassword ? "#ccc" : "#f4b400";
        }
    });
}

// --- LÓGICA PARA VER CONTRASEÑA EN EL LOGIN ---
const btnVerLogin = document.getElementById("btnVerLogAdmin");
if (btnVerLogin) {
    btnVerLogin.addEventListener("click", function() {
        const inputPass = document.getElementById("logPass");
        if (inputPass) {
            const esPassword = inputPass.type === "password";
            inputPass.type = esPassword ? "text" : "password";
            this.textContent = esPassword ? "Ocultar" : "Ver";
            this.style.background = esPassword ? "#ccc" : "#f4b400";
        }
    });
}
// --- RF-04: GESTIÓN DE CIERRE SEGURO ---

function abrirConfirmacionSalida() {
    const modal = document.getElementById('modalRF04');
    if (modal) {
        modal.style.display = 'flex'; // Muestra el modal centrado
    }
}

function cerrarConfirmacionSalida() {
    const modal = document.getElementById('modalRF04');
    if (modal) {
        modal.style.display = 'none'; // Oculta el modal
    }
}

function ejecutarCierreSesion() {
    // Borramos los datos del LocalStorage
    localStorage.removeItem("usuario");
    localStorage.removeItem("tipoSesion");
    
    // Redirección limpia al index
    const esRutaUsuario = window.location.pathname.includes('/usuario/');
    window.location.href = esRutaUsuario ? '../index.html' : 'index.html';
}

// Vinculamos el botón de "SÍ, CERRAR SESIÓN" cuando cargue el DOM
document.addEventListener("DOMContentLoaded", () => {
    const btnConfirmar = document.getElementById("btnConfirmarSalida");
    if (btnConfirmar) {
        btnConfirmar.addEventListener("click", ejecutarCierreSesion);
    }
});

