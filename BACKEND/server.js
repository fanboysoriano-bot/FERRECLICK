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

app.get('/api/dashboard-stats', (req, res) => {
    // Esta es la versión correcta, trae nombre, stock y sku
    const query = 'SELECT nombre, stock, sku FROM productos';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error("Error en BD:", err);
            return res.status(500).json({ error: 'Error en la base de datos' });
        }
        
        // Enviamos los datos con los nombres correctos
        res.json({ productos: results });
    });
});
// Ruta para AGREGAR o ACTUALIZAR productos
app.post('/api/actualizar-producto', (req, res) => {
    const { nombre, sku, categoria, precio, stock, descripcion, imagen_url } = req.body;

    // Usamos 'INSERT ... ON DUPLICATE KEY UPDATE' 
    // Esto significa: Si el SKU ya existe, actualiza los datos. Si no, crea uno nuevo.
    const sql = `
        INSERT INTO productos (sku, nombre, categoria, precio, stock, descripcion, imagen_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            nombre = VALUES(nombre),
            categoria = VALUES(categoria),
            precio = VALUES(precio),
            stock = VALUES(stock),
            descripcion = VALUES(descripcion),
            imagen_url = VALUES(imagen_url)
    `;

    db.query(sql, [sku, nombre, categoria, precio, stock, descripcion, imagen_url], (err, result) => {
        if (err) {
            console.error("Error al guardar producto:", err);
            return res.status(500).json({ error: 'Error al guardar en BD' });
        }
        res.status(200).json({ mensaje: 'Producto procesado correctamente' });
    });
});
// Ruta para registrar un nuevo Administrador
app.post('/api/registro-admin', (req, res) => {
    const { nombre, correo, rol, id_fisico, password } = req.body;

    // Buscamos si existe ya sea el correo o el ID físico
    const checkQuery = 'SELECT correo, id_fisico FROM administradores WHERE correo = ? OR id_fisico = ?';
    
    db.query(checkQuery, [correo, id_fisico], (err, results) => {
        if (err) return res.status(500).json({ error: "Error de servidor" });

        if (results.length > 0) {
            // Evaluamos cuál de los dos está duplicado
            const existeCorreo = results.some(u => u.correo === correo);
            const existeID = results.some(u => u.id_fisico === id_fisico);

            let mensaje = "Error: ";
            if (existeCorreo && existeID) mensaje += "El correo y el ID físico ya están registrados.";
            else if (existeCorreo) mensaje += "Este correo ya está en uso.";
            else mensaje += "Este ID físico ya está asignado a otro administrador.";

            return res.status(400).json({ error: mensaje });
        }

        // Si no existen, insertamos
        const sql = `INSERT INTO administradores (nombre_completo, correo, password, rol, id_fisico) VALUES (?, ?, ?, ?, ?)`;
        db.query(sql, [nombre, correo, password, rol, id_fisico], (err, result) => {
            if (err) return res.status(500).json({ error: 'Error al registrar' });
            res.status(200).json({ mensaje: 'Registro exitoso' });
        });
    });
});
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});
const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});