const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();

app.use(express.json());
// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '../FRONTEND')));

// API directa
app.get('/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Servidor iniciado en puerto ${PORT}`);
});