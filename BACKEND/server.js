const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const port = process.env.PORT || 3000; // OBLIGATORIO: Usar el puerto de Azure

app.use(cors());
app.use(express.json());

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../FRONTEND')));

// Conexión a BD - A PRUEBA DE FALLOS
const db = mysql.createConnection({
    host: 'bv0bgx9jc7gccq5zvcq9-mysql.services.clever-cloud.com',
    user: 'uac6u3e0ls5llqsg',
    password: 'vU0caGrDdvGaRalB16Lq', 
    database: 'bv0bgx9jc7gccq5zvcq9'
});

db.connect(err => {
    if (err) console.error("Error BD:", err);
    else console.log("BD conectada");
});

// Ruta de prueba para verificar que el servidor vive
app.get('/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Fallback para SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});