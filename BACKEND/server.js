const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();

app.use(cors());
app.use(express.json());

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
    // Esto aparecerá en los logs de Azure que acabas de ver
    console.log("--- INTENTO DE CARGA DE PRODUCTO ---");
    console.log("ID recibido en el servidor:", id); 

    // Si el ID es la palabra "undefined", el error está en el botón del index.html
    if (id === 'undefined') {
        return res.status(400).json({ error: 'El ID recibido es inválido (undefined)' });
    }

    db.query('SELECT * FROM productos WHERE id = ?', [id], (err, results) => {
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
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});