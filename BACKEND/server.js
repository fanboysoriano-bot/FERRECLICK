const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../FRONTEND')));

// Conexión a la base de datos
// Cambia esto:
// const db = mysql.createConnection({...});

// Por esto:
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

// Conectar a la BD
db.connect((err) => {
    if (err) {
        console.error('Error al conectar a la BD:', err);
    } else {
        console.log('BD conectada correctamente');
    }
});

// Ruta de prueba
app.get('/ping', (req, res) => {
    res.json({
        ok: true,
        mensaje: 'Servidor funcionando'
    });
});

// Ruta para obtener productos
// Nueva ruta para filtrar por categoría
app.get('/productos/categoria/:cat', (req, res) => {
    const categoria = req.params.cat;
    // IMPORTANTE: Asegúrate de que el nombre de la columna en la BD sea 'categoria'
    db.query('SELECT * FROM productos WHERE categoria = ?', [categoria], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error en BD' });
        res.json(results);
    });
});
// Fallback SPA
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});