const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Archivos estáticos
app.use(express.static(path.join(__dirname, '../FRONTEND')));

// Conexión MySQL
const db = mysql.createConnection({
    host: 'bv0bgx9jc7gccq5zvcq9-mysql.services.clever-cloud.com',
    user: 'uac6u3e0ls5llqsg',
    password: 'vU0caGrDdvGaRalB16Lq',
    database: 'bv0bgx9jc7gccq5zvcq9',
    port: 3306,
    ssl: {
        rejectUnauthorized: false
    }
});

// Conectar BD
db.connect((err) => {
    if (err) {
        console.error('❌ Error al conectar a la BD:', err);
    } else {
        console.log('✅ BD conectada correctamente');
    }
});

// Ruta de prueba
app.get('/test', (req, res) => {
    res.json({
        ok: true,
        mensaje: 'Servidor funcionando'
    });
});

// Ping
app.get('/ping', (req, res) => {
    res.json({
        ok: true,
        mensaje: 'Ping OK'
    });
});

// Productos
app.get('/productos', (req, res) => {

    console.log('📦 Entró a /productos');

    db.query('SELECT * FROM productos', (err, results) => {

        if (err) {
            console.error('❌ ERROR SQL:', err);
            return res.status(500).json({
                error: err.message
            });
        }

        console.log(`✅ Productos encontrados: ${results.length}`);

        res.json(results);
    });
});

// Fallback SPA
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en puerto ${port}`);
});