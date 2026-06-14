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
app.get('/productos', (req, res) => {
    // Usamos pool.query en lugar de db.query
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) {
            console.error('Error al consultar:', err);
            return res.status(500).json({ error: 'Error en la base de datos' });
        }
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