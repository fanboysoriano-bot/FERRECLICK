const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db'); 

const app = express();

// --- DEFINICIÓN DE RUTA ESTATICA ---
// Esto define la carpeta donde está tu FRONTEND correctamente
const frontendDir = path.join(__dirname, '../FRONTEND');

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// --- SERVIR FRONTEND ---
app.use(express.static(frontendDir));

// --- RUTAS DE API ---
// 1. Obtener todos los productos
app.get('/productos', (req, res) => {
    const query = 'SELECT id_producto AS id, nombre AS nom, precio, imagen_url AS img, sku, categoria, stock, descripcion FROM productos';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 2. Filtrar por categoría
app.get('/productos/categoria/:categoria', (req, res) => {
    const cat = req.params.categoria;
    const query = 'SELECT id_producto AS id, nombre AS nom, precio, imagen_url AS img, sku, categoria, stock, descripcion FROM productos WHERE categoria = ?';
    db.query(query, [cat], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 3. Obtener producto por ID
app.get('/productos/:id', (req, res) => {
    const id = req.params.id;
    const query = `
        SELECT p.id_producto AS id, p.nombre AS nom, p.precio, p.imagen_url AS img, 
               p.sku, p.categoria, p.stock, p.descripcion, 
               GROUP_CONCAT(g.url_imagen) AS galeria 
        FROM productos p 
        LEFT JOIN galeria_productos g ON p.id_producto = g.id_producto 
        WHERE p.id_producto = ?
        GROUP BY p.id_producto`;
    
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length === 0) return res.status(404).json({ message: "No encontrado" });
        
        const producto = result[0];
        producto.galeria = producto.galeria ? producto.galeria.split(',') : [];
        res.json(producto);
    });
});

// 4. Ruta de REGISTRO
app.post('/registro', async (req, res) => {
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;
    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)';
        
        db.query(sql, [nombre, apellido_paterno, apellido_materno, email, telefono, passwordHash], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: "El correo ya está registrado." });
                return res.status(500).json({ error: "Error en el servidor." });
            }
            res.status(200).json({ message: "Usuario registrado con éxito" });
        });
    } catch (error) {
        res.status(500).json({ error: "Error interno al procesar registro" });
    }
});

// 5. Ver usuarios
app.get('/usuarios', (req, res) => {
    db.query('SELECT * FROM usuarios', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// --- RUTA SPA (COMODÍN) ---
// Debe ir al FINAL para no interferir con las rutas de API
app.get('/*', (req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
});

// --- MIDDLEWARE PARA GESTIONAR RUTAS DESCONOCIDAS ---
app.use((req, res, next) => {
    // Si la ruta empieza con /productos, /registro, o /usuarios, no hagas nada (pasa a las rutas)
    if (req.path.startsWith('/productos') || req.path.startsWith('/registro') || req.path.startsWith('/usuarios')) {
        return next();
    }
    // Si no es ninguna de las anteriores, intenta servir el index.html
    const indexPath = path.join(frontendDir, 'index.html');
    res.sendFile(indexPath);
});

// --- TUS RUTAS DE API (sin cambios) ---
app.get('/productos', (req, res) => { ... });
// ... (el resto de tus rutas aquí)

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});