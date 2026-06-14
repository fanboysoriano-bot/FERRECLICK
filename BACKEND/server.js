const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();

// =========================
// CONFIGURACIÓN DE PATHS
// =========================
const frontendDir = path.join(__dirname, '../FRONTEND');

// =========================
// MIDDLEWARES
// =========================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir frontend estático
app.use(express.static(frontendDir));

// =========================
// API ROUTES
// =========================

// 1. Obtener productos
app.get('/productos', (req, res) => {
    const query = 'SELECT id_producto AS id, nombre AS nom, precio, imagen_url AS img, sku, categoria, stock, descripcion FROM productos';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error("❌ ERROR EN CONSULTA SQL:", err); // Esto aparecerá en el Log Stream de Azure
            return res.status(500).json({ 
                error: "Error en la base de datos", 
                detalle: err.message,
                query: query
            });
        }
        res.json(results);
    });
});
// 2. Productos por categoría
app.get('/productos/categoria/:categoria', (req, res) => {
    const query = `
        SELECT id_producto AS id, nombre AS nom, precio, imagen_url AS img,
               sku, categoria, stock, descripcion
        FROM productos
        WHERE categoria = ?
    `;

    db.query(query, [req.params.categoria], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 3. Producto por ID
app.get('/productos/:id', (req, res) => {
    const query = `
        SELECT p.id_producto AS id, p.nombre AS nom, p.precio, p.imagen_url AS img,
               p.sku, p.categoria, p.stock, p.descripcion,
               GROUP_CONCAT(g.url_imagen) AS galeria
        FROM productos p
        LEFT JOIN galeria_productos g ON p.id_producto = g.id_producto
        WHERE p.id_producto = ?
        GROUP BY p.id_producto
    `;

    db.query(query, [req.params.id], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) {
            return res.status(404).json({ message: "No encontrado" });
        }

        const producto = result[0];
        producto.galeria = producto.galeria ? producto.galeria.split(',') : [];
        res.json(producto);
    });
});

// 4. Registro usuario
app.post('/registro', async (req, res) => {
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO usuarios
            (nombre, apellido_paterno, apellido_materno, email, telefono, password)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(sql,
            [nombre, apellido_paterno, apellido_materno, email, telefono, passwordHash],
            (err) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ error: "El correo ya está registrado." });
                    }
                    return res.status(500).json({ error: "Error en el servidor." });
                }

                res.json({ message: "Usuario registrado con éxito" });
            }
        );

    } catch (error) {
        res.status(500).json({ error: "Error interno" });
    }
});

// 5. Usuarios
app.get('/usuarios', (req, res) => {
    db.query('SELECT * FROM usuarios', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// =========================
// SPA FALLBACK (IMPORTANTE)
// =========================
// ... (resto de tus rutas arriba)

// =========================
// SPA FALLBACK (CORREGIDO)
// =========================
app.use((req, res, next) => {
    const apiRoutes = ['/productos', '/registro', '/usuarios'];
    if (apiRoutes.some(route => req.path.startsWith(route))) {
        return next();
    }
    res.sendFile(path.join(frontendDir, 'index.html'));
});

// =========================
// START SERVER
// =========================
// ... (tu función startServer)
// =========================
// SPA FALLBACK (CORREGIDO)
// =========================
app.use((req, res, next) => {
    // Si la ruta empieza por /, pero no es una ruta de API, sirve el index.html
    const apiRoutes = ['/productos', '/registro', '/usuarios'];
    if (apiRoutes.some(route => req.path.startsWith(route))) {
        return next();
    }
    res.sendFile(path.join(frontendDir, 'index.html'));
});
// =========================
// START SERVER
// =========================
const startServer = () => {
    console.log("Intentando conectar a la base de datos...");
    
    // Probamos la conexión antes de arrancar
    db.query('SELECT 1', (err) => {
        if (err) {
            console.error("❌ Fallo crítico al conectar BD:", err);
            process.exit(1); // Esto fuerza a Azure a reiniciar el proceso
        }
        
        console.log("✅ Conexión a BD verificada. Iniciando servidor...");
        app.listen(process.env.PORT || 3000, () => {
            console.log(`🚀 Servidor en puerto ${process.env.PORT || 3000}`);
        });
    });
};

startServer();