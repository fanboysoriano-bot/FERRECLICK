const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2');

const app = express();
const frontendDir = path.join(__dirname, '../FRONTEND');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(frontendDir));

// Conexión única a base de datos
const db = mysql.createConnection({
    host: 'bv0bgx9jc7gccq5zvcq9-mysql.services.clever-cloud.com',
    user: 'uac6u3e0ls5llqsg',
    password: 'vU0caGrDdvGaRalB16Lq', 
    database: 'bv0bgx9jc7gccq5zvcq9'
});

// =========================
// RUTAS API (SIN SKU)
// =========================

// 1. Obtener todos los productos
app.get('/productos', (req, res) => {
    const query = `
        SELECT p.id_producto AS id, p.nombre AS nom, p.descripcion, 
               p.precio, p.stock, p.categoria,
               COALESCE(g.url_imagen, p.imagen_url) AS img
        FROM productos p
        LEFT JOIN galeria_productos g ON p.id_producto = g.id_producto
        GROUP BY p.id_producto
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            // AQUÍ ESTÁ LA CLAVE: Enviamos el error al navegador
            console.error("❌ ERROR EN BD:", err);
            return res.status(500).json({ error: "Error en base de datos", detalle: err.message });
        }
        res.json(results);
    });
});

// 2. Productos por categoría
app.get('/productos/categoria/:categoria', (req, res) => {
    // Consulta SQL limpia, sin 'sku' (ya que confirmamos que no existe)
    const query = `
        SELECT id_producto AS id, nombre AS nom, precio, imagen_url AS img, 
               categoria, stock, descripcion
        FROM productos 
        WHERE categoria = ?
    `;

    db.query(query, [req.params.categoria], (err, results) => {
        // Solo un bloque de error, bien estructurado
        if (err) {
            console.error("❌ ERROR EN BD:", err);
            return res.status(500).json({ error: "Error en base de datos", detalle: err.message });
        }
        res.json(results);
    });
});

// 3. Producto por ID
app.get('/productos/:id', (req, res) => {
    const query = `
        SELECT p.id_producto AS id, p.nombre AS nom, p.descripcion, 
               p.precio, p.stock, p.categoria,
               GROUP_CONCAT(g.url_imagen) AS galeria
        FROM productos p
        LEFT JOIN galeria_productos g ON p.id_producto = g.id_producto
        WHERE p.id_producto = ?
        GROUP BY p.id_producto
    `;
    db.query(query, [req.params.id], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) return res.status(404).json({ message: "No encontrado" });
        const producto = result[0];
        producto.galeria = producto.galeria ? producto.galeria.split(',') : [];
        res.json(producto);
    });
});

// 4. Registro y Usuarios
app.post('/registro', async (req, res) => {
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)`;
        db.query(sql, [nombre, apellido_paterno, apellido_materno, email, telefono, passwordHash], (err) => {
            if (err) return res.status(500).json({ error: "Error en servidor" });
            res.json({ message: "Usuario registrado" });
        });
    } catch (error) { res.status(500).json({ error: "Error interno" }); }
});

app.get('/usuarios', (req, res) => {
    db.query('SELECT * FROM usuarios', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});


// SPA FALLBACK (CORREGIDO)
// =========================
// Usamos una expresión regular para que Express no intente 
// convertir el asterisco en un parámetro de nombre.
app.get(/^\/(?!productos|registro|usuarios).*/, (req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
});

// Iniciar servidor
app.listen(process.env.PORT || 3000, () => {
    console.log(`🚀 Servidor iniciado en puerto ${process.env.PORT || 3000}`);
});