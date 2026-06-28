const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();

app.use(express.json());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});
app.use(cors());
app.use(express.static(path.join(__dirname, '../FRONTEND')));

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: { rejectUnauthorized: false },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
// Prueba de conexión al arrancar
db.getConnection((err, connection) => {
    if (err) {
        console.error("❌ ERROR AL CONECTAR A LA BD:", err);
    } else {
        console.log("✅ CONEXIÓN A LA BD EXITOSA");
        connection.release();
    }
});
// Ruta de prueba
app.get('/ping', (req, res) => {
    res.json({ ok: true, mensaje: 'Servidor funcionando' });
});

// Ruta general de productos (La habías borrado, es necesaria)
app.get('/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en BD' });
        res.json(results);
    });
});

// Ruta para filtrar por categoría
app.get('/productos/categoria/:cat', (req, res) => {
    const categoria = req.params.cat;
    db.query('SELECT * FROM productos WHERE categoria = ?', [categoria], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en BD' });
        res.json(results);
    });
});

// Ruta para obtener un producto específico por ID
app.get('/productos/:id', (req, res) => {
    const id = req.params.id;
    // Cambiamos 'id' por 'id_producto' en la consulta SQL
    db.query('SELECT * FROM productos WHERE id_producto = ?', [id], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: 'Error en la base de datos' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        res.json(results[0]);
    });
});

// Ruta para registrar usuario
// Ruta para registrar usuario
app.post('/registro', (req, res) => {
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;

    const nombreLimpio = nombre || "Sin nombre";
    const apPatLimpio = apellido_paterno || "N/A"; 
    const apMatLimpio = apellido_materno || null; 

    // Buscamos si existe alguno de los dos
    const checkQuery = 'SELECT email, telefono FROM usuarios WHERE email = ? OR telefono = ?';
    
    db.query(checkQuery, [email, telefono], (err, results) => {
        if (err) return res.status(500).json({ error: "Error en BD" });

        if (results.length > 0) {
            // Evaluamos cuál está duplicado
            const existeEmail = results.some(u => u.email === email);
            const existeTelefono = results.some(u => u.telefono === telefono);

            let mensaje = "El ";
            if (existeEmail && existeTelefono) mensaje += "correo y el teléfono ya están registrados.";
            else if (existeEmail) mensaje += "correo ya se encuentra registrado.";
            else mensaje += "teléfono ya se encuentra registrado.";

            return res.status(400).json({ error: mensaje });
        }

        // Si no hay duplicados, procedemos al INSERT
        const query = `INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)`;
        db.query(query, [nombreLimpio, apPatLimpio, apMatLimpio, email, telefono, password], (err, result) => {
            if (err) return res.status(500).json({ error: "Fallo BD" });
            res.status(201).json({ mensaje: 'Registro exitoso' });
        });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;

    // Buscamos al usuario por correo
    const query = 'SELECT * FROM usuarios WHERE email = ? AND password = ?';

    db.query(query, [email, password], (err, results) => {
        if (err) {
            console.error("Error al loguear:", err);
            return res.status(500).json({ error: 'Error en el servidor' });
        }

        if (results.length > 0) {
            // Login exitoso
            const usuario = results[0];
            res.status(200).json({ 
                mensaje: 'Login exitoso', 
                nombre: usuario.nombre 
            });
        } else {
            // Credenciales incorrectas
            res.status(401).json({ error: 'Correo o contraseña incorrectos' });
        }
    });
});
//formulario direcciones
app.post('/guardar-direccion', (req, res) => {
    const { id_usuario, calle, num_exterior, num_interior, entre_calle_1, entre_calle_2, estado, municipio, cp } = req.body;

const sql = `INSERT INTO direcciones 
             (id_usuario, calle, num_exterior, num_interior, entre_calle_1, entre_calle_2, estado, municipio, cp) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(sql, [id_usuario || 0, calle, num_exterior, num_interior, entre_calle_1, entre_calle_2, estado, municipio, cp], (err, result) => {
        if (err) {
            console.error("Error SQL:", err.message);
            // Esto devolverá el error real a tu consola de Chrome para confirmar
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({ mensaje: 'Guardado correctamente' });
    });
});
//direciones de usuario
app.get('/obtener-direcciones/:id_usuario', (req, res) => {
    const id_usuario = req.params.id_usuario;
    const sql = "SELECT * FROM direcciones WHERE id_usuario = ? OR id_usuario = 0 ORDER BY fecha_creacion DESC";

    db.query(sql, [id_usuario], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al consultar la base de datos' });
        }
        res.json(results);
    });
});
// Asegúrate de tener esto en tu server.js
app.post('/api/guardar-pedido', async (req, res) => {
    // Recibimos los datos del cliente
    const { id_usuario, numero_orden, total, productos, direccion } = req.body;
    
    // Convertimos los productos a JSON para guardarlos en una sola celda
    const productosString = JSON.stringify(productos);

    try {
        // Usamos pool para manejar la conexión de forma eficiente
        const [result] = await pool.query(
            'INSERT INTO pedidos (id_usuario, numero_orden, total, productos_json, direccion_entrega, fecha_creacion) VALUES (?, ?, ?, ?, ?, NOW())',
            [id_usuario, numero_orden, total, productosString, direccion]
        );
        
        res.status(200).json({ success: true, message: 'Pedido registrado con éxito' });
    } catch (err) {
        console.error("Error al guardar pedido:", err);
        res.status(500).json({ error: 'Error interno al guardar en BD' });
    }
});

app.post('/login-admin', (req, res) => {
    const { correo, pass } = req.body;
    console.log("Intentando login para:", correo);

    // Usamos la versión de callback que tu servidor ya soporta
    const query = 'SELECT rol FROM administradores WHERE correo = ? AND password = ?';
    
    db.query(query, [correo, pass], (err, results) => {
        if (err) {
            console.error("ERROR EN BD:", err);
            return res.status(500).json({ error: 'Error interno de base de datos' });
        }

        if (results.length > 0) {
            res.status(200).json({ success: true, rol: results[0].rol });
        } else {
            res.status(401).json({ success: false, message: "Usuario no encontrado" });
        }
    });
});

app.get('/api/datos-dashboard', (req, res) => {
    // Ejemplo de consulta para obtener datos del día
    const query = `
        SELECT 
            (SELECT COUNT(*) FROM productos WHERE stock < 5) as stockBajo,
            (SELECT COUNT(*) FROM ventas WHERE fecha = CURDATE()) as ventasHoy,
            (SELECT SUM(total) FROM ventas WHERE fecha = CURDATE()) as ingresos
    `;
    
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: 'Error' });
        res.json({
            stockBajo: results[0].stockBajo,
            ventasHoy: results[0].ventasHoy,
            ingresos: results[0].ingresos || 0
        });
    });
});
app.get('/api/dashboard-stats', (req, res) => {
    // Consulta: Cuenta productos con stock bajo (ej. menos de 5 unidades)
    const query = `
        SELECT 
            (SELECT COUNT(*) FROM productos WHERE stock < 5) as stockBajo,
            (SELECT SUM(stock) FROM productos) as totalInventario,
            (SELECT COUNT(*) FROM productos) as totalProductos
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error en BD' });
        }
        res.json(results[0]);
    });
});
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});
const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});