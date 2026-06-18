// ======================================================
// 1. FUNCIONES GLOBALES (Navegación y Modales)
// ======================================================
function abrirModalLogin() { const m = document.getElementById('modalLogin'); if (m) m.style.display = 'flex'; else window.location.href = window.location.pathname.includes('/usuario/') ? 'pre_login.html' : 'usuario/pre_login.html'; }
function cerrarModalLogin() { const m = document.getElementById('modalLogin'); if (m) m.style.display = 'none'; }
function abrirModalRegistro() { const m = document.getElementById('modalRol'); if (m) m.style.display = 'flex'; else window.location.href = window.location.pathname.includes('/usuario/') ? 'pre_login.html' : 'usuario/pre_login.html'; }
function cerrarModalRegistro() { const m = document.getElementById('modalRol'); if (m) m.style.display = 'none'; }
function togglePanel() { const p = document.getElementById("panelUsuario"); if (p) p.style.display = (p.style.display === "none" || p.style.display === "") ? "block" : "none"; }
function cerrarSesion() { const m = document.getElementById('modalRF04'); if (m) m.style.display = 'flex'; else ejecutarSalidaDefinitiva(); }
function cerrarConfirmacionSalida() { const m = document.getElementById('modalRF04'); if (m) m.style.display = 'none'; }
function ejecutarSalidaDefinitiva() { localStorage.clear(); const path = window.location.pathname.includes('/usuario/') ? '../index.html' : 'index.html'; window.location.href = path; }

// ======================================================
// 2. LÓGICA DE EVENTOS (Unificada)
// ======================================================
document.addEventListener("DOMContentLoaded", () => {
    
    // --- Renderizado de interfaz ---
    const contenedor = document.getElementById("userActions");
    const usuarioRaw = localStorage.getItem("usuario");
    if (contenedor) {
        if (usuarioRaw) {
            const user = JSON.parse(usuarioRaw);
            contenedor.innerHTML = `<div onclick="togglePanel()" style="cursor:pointer; background:#f3b333; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold;">${user.nombre.charAt(0).toUpperCase()}</div>`;
        } else {
            contenedor.innerHTML = `<button onclick="abrirModalLogin()">Login</button><button onclick="abrirModalRegistro()">Registro</button>`;
        }
    }

    // --- Registro Cliente (TU CÓDIGO ORIGINAL SIN CAMBIOS) ---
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
            if (!datos.nombre || !datos.email || !datos.telefono || !datos.password) {
                Swal.fire({ title: 'Campos Incompletos', text: 'Llena todos los campos.', icon: 'warning', confirmButtonColor: '#f3b333' });
                return;
            }
            if (datos.telefono.length !== 10 || !/^\d+$/.test(datos.telefono)) {
                Swal.fire({ title: 'Teléfono Inválido', text: 'Debe tener 10 dígitos.', icon: 'warning', confirmButtonColor: '#f3b333' });
                return;
            }
            const password = document.getElementById("password").value;
            const confirmar = document.getElementById("confirmar").value;
            const regexEstricta = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
            if (password !== confirmar) { Swal.fire({ title: 'Error', text: 'Las contraseñas no coinciden.', icon: 'error' }); return; }
            if (!regexEstricta.test(password)) { Swal.fire({ title: 'Contraseña no válida', text: 'Debe cumplir los requisitos de seguridad.', icon: 'warning' }); return; }
            
            try {
                const response = await fetch('https://ferreclick-sistema-bmfecadpgkexhjes.eastus-01.azurewebsites.net/registro', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
                });
                const result = await response.json();
                if (response.ok) {
                    localStorage.setItem("usuario", JSON.stringify({ nombre: datos.nombre }));
                    localStorage.setItem("tipoSesion", "cliente");
                    Swal.fire({ title: '¡Registro Exitoso!', icon: 'success' }).then(() => { window.location.href = "../index.html"; });
                } else {
                    Swal.fire({ title: 'Error', text: result.error, icon: 'error' });
                }
            } catch (error) { Swal.fire({ title: 'Error de conexión', icon: 'error' }); }
        });
    }

    // --- Registro Administrador ---
    const formAdmin = document.getElementById("formRegistroAdmin");
    if (formAdmin) {
        formAdmin.addEventListener("submit", async (e) => {
            e.preventDefault();
            const adminData = {
                nombre: document.getElementById("regNombre").value.trim(),
                correo: document.getElementById("regCorreo").value.trim(),
                puesto: document.getElementById("regRol").value,
                pass: document.getElementById("regPass").value.trim()
            };
            try {
                const response = await fetch('/api/registrar-admin', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(adminData)
                });
                const result = await response.json();
                if (result.success) { alert("✅ Registro exitoso: " + result.idAsignado); window.location.href = "../index.html"; }
                else { alert("❌ Error: " + result.error); }
            } catch (err) { alert("❌ Fallo en el servidor."); }
        });
    }

    // --- Botones Ver/Ocultar (Global) ---
    document.addEventListener("click", (e) => {
        if (["togglePass", "btnVerLogAdmin", "btnVerRegAdmin", "btnVerPass"].includes(e.target.id)) {
            const input = document.getElementById("regPass") || document.getElementById("logPass") || document.getElementById("password");
            if (input) {
                const esPass = input.type === "password";
                input.type = esPass ? "text" : "password";
                e.target.textContent = esPass ? "OCULTAR" : "VER";
            }
        }
    });

    const btnConfirmar = document.getElementById("btnConfirmarSalida");
    if (btnConfirmar) btnConfirmar.addEventListener("click", ejecutarSalidaDefinitiva);
});
