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
    // 1. Extraemos los datos
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;

    // 2. Limpieza de datos (tu lógica actual)
    const nombreLimpio = nombre || "Sin nombre";
    const apPatLimpio = apellido_paterno || "N/A"; 
    const apMatLimpio = apellido_materno || null; 

    // 3. Verificación de duplicados (Nuevo)
    const checkQuery = 'SELECT email, telefono FROM usuarios WHERE email = ? OR telefono = ?';
    
    db.query(checkQuery, [email, telefono], (err, results) => {
        if (err) {
            console.error("❌ ERROR AL VERIFICAR DUPLICADOS:", err);
            return res.status(500).json({ error: "Error en la verificación de datos" });
        }

        if (results.length > 0) {
            // Si el resultado es mayor a 0, ya existe alguien con ese correo o teléfono
            return res.status(400).json({ error: "El correo o teléfono ya se encuentran registrados." });
        }

        // 4. Si no hubo duplicados, procedemos con el INSERT original
        console.log("📥 Datos procesados para insertar:", { nombreLimpio, apPatLimpio, apMatLimpio, email });
        const query = `INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)`;
        
        db.query(query, [nombreLimpio, apPatLimpio, apMatLimpio, email, telefono, password], (err, result) => {
            if (err) {
                console.error("❌ ERROR CRÍTICO SQL:", err);
                return res.status(500).json({ error: "Fallo BD: " + err.message });
            }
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
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});