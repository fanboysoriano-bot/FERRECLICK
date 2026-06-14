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
const db = mysql.createConnection({
    host: 'bv0bgx9jc7gccq5zvcq9-mysql.services.clever-cloud.com',
    user: 'uac6u3e0ls5llqsg',
    password: 'vU0caGrDdvGaRalB16Lq',
    database: 'bv0bgx9jc7gccq5zvcq9',
    port: 3306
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
    console.log("Entró a /productos");

    db.query('SELECT * FROM productos', (err, results) => {
        if (err) {
            console.error("ERROR SQL:", err);
            return res.status(500).json(err);
        }

        console.log("Productos encontrados:", results.length);
        res.json(results);
    });
});;

// Fallback SPA
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND/index.html'));
});

app.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`);
});