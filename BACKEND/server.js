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

// Ruta para registrar administrador con validación de roles_maestros
app.post('/registro-admin', (req, res) => {
    const { nombre, puesto, correo, pass, fisID } = req.body;

    // 1. Validar contra roles_maestros
    const sqlValidacion = `SELECT * FROM roles_maestros WHERE puesto = ? AND correo_oficial = ? AND password_oficial = ?`;
    
    db.query(sqlValidacion, [puesto, correo, pass], (err, results) => {
        if (err) return res.status(500).json({ error: "Error de servidor" });

        if (results.length === 0) {
            return res.status(401).json({ error: "Credenciales de rol no válidas." });
        }

        // 2. Si es válido, insertar en usuarios_admin
        const sysID = "G" + Math.floor(100 + Math.random() * 900); // Genera ID de sistema
        const sqlRegistro = `INSERT INTO usuarios_admin (sysID, nombre, correo, password, rol, fisID) VALUES (?, ?, ?, ?, ?, ?)`;

        db.query(sqlRegistro, [sysID, nombre, correo, pass, puesto, fisID], (err, result) => {
            if (err) return res.status(500).json({ error: "No se pudo completar el registro" });
            res.status(201).json({ success: true, sysID: sysID });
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