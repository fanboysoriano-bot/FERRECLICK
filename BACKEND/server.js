const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs'); // ¡Corregido aquí para compatibilidad con Azure Windows!
const db = require('./db'); 

const app = express();

// --- CONFIGURACIÓN DE MIDDLEWARE (FUNDAMENTAL PARA LOS POST) ---
app.use(cors());
app.use(express.json()); // Necesario para recibir JSON del frontend
app.use(express.urlencoded({ extended: true })); // Necesario para formularios

// Servir archivos estáticos
// Cambia esto en tu server.js:
// Esto servirá tu index.html correctamente desde cualquier carpeta
app.use(express.static(frontendDir));

app.get('/', (req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
});

// Ruta comodín corregida
app.get(/.*/, (req, res, next) => {
    // Si la ruta empieza con nuestras APIs, ignoramos y dejamos que Express maneje la API
    if (req.path.startsWith('/productos') || req.path.startsWith('/registro') || req.path.startsWith('/usuarios')) {
        return next();
    }
    // Si no, devolvemos el index.html
    res.sendFile(path.join(frontendDir, 'index.html'));
});
// AÑADE ESTO: Para que todas las rutas que no sean /productos o /registro 
// sigan mostrando tu index.html (esto arregla el error de "no encontrado")
// Usamos una expresión regular que Express sí entiende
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
    // Agregamos log para depuración
    console.log("Solicitud de registro recibida:", req.body);
    
    const { nombre, apellido_paterno, apellido_materno, email, telefono, password } = req.body;

    try {
        const passwordHash = await bcrypt.hash(password, 10); // El método funciona exactamente igual
        const sql = 'INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, telefono, password) VALUES (?, ?, ?, ?, ?, ?)';
        
        db.query(sql, [nombre, apellido_paterno, apellido_materno, email, telefono, passwordHash], (err, result) => {
            if (err) {
                console.error("Error en DB:", err);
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

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});