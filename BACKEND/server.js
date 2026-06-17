const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();

// --- 1. MIDDLEWARES (Deben ir al inicio) ---
app.use(express.json());
app.use(cors());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// --- 2. CONFIGURACIÓN DE BD ---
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

db.getConnection((err, connection) => {
    if (err) console.error("❌ ERROR AL CONECTAR A LA BD:", err);
    else { console.log("✅ CONEXIÓN A LA BD EXITOSA"); connection.release(); }
});

// --- 3. RUTAS DE API (Están antes de los archivos estáticos) ---
app.get('/ping', (req, res) => res.json({ ok: true, mensaje: 'Servidor funcionando' }));

app.get('/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en BD' });
        res.json(results);
    });
});

app.get('/productos/categoria/:cat', (req, res) => {
    const categoria = req.params.cat;
    db.query('SELECT * FROM productos WHERE categoria = ?', [categoria], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en BD' });
        res.json(results);
    });
});

app.get('/productos/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM productos WHERE id_producto = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en la base de datos' });
        if (results.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
        res.json(results[0]);
    });
});

// RUTAS DE REGISTRO Y LOGIN (Mantienen su lógica de diagnóstico)
app.post('/registro', (req, res) => {
    console.log("LOG DE DIAGNÓSTICO: Recibiendo petición de registro...");
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;
    
    if (!nombre || !email) return res.status(400).json({ error: "Faltan datos" });

    const query = `INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)`;
    db.query(query, [nombre, apellido_paterno, apellido_materno, email, telefono, password], (err, result) => {
        if (err) { console.error("ERROR SQL:", err); return res.status(500).json({ error: err.message }); }
        res.status(201).json({ mensaje: 'Registro exitoso' });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM usuarios WHERE email = ? AND password = ?', [email, password], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en el servidor' });
        if (results.length > 0) res.status(200).json({ mensaje: 'Login exitoso', nombre: results[0].nombre });
        else res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    });
});

// --- 4. ARCHIVOS ESTÁTICOS Y CATCH-ALL (Al final) ---
app.use(express.static(path.join(__dirname, '../FRONTEND')));
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Servidor corriendo en puerto ${port}`));