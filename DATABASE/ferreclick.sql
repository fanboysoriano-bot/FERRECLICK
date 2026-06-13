-- 1. Crear la base de datos desde cero
CREATE DATABASE IF NOT EXISTS ferreclick_db;
USE ferreclick_db;

-- 2. Tabla de Usuarios (Soporta el login de clientes y administradores)
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('cliente', 'admin') DEFAULT 'cliente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Productos (Tu catálogo completo)
CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen_url VARCHAR(255),
    categoria VARCHAR(50)
);

-- 4. Tabla de Órdenes (Guarda el resumen de las ventas)
CREATE TABLE IF NOT EXISTS ordenes (
    id_orden INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    estado ENUM('pendiente', 'completado', 'cancelado') DEFAULT 'pendiente',
    fecha_venta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- 5. Detalle de la Orden (Relaciona qué productos y qué cantidad lleva cada venta)
CREATE TABLE IF NOT EXISTS detalle_orden (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_orden INT NOT NULL,
    id_producto INT,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_orden) REFERENCES ordenes(id_orden) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE SET NULL
);

-- =========================================================
-- 6. DATOS DE PRUEBA (Para que la estrenes con contenido)
-- =========================================================

-- Cuentas de prueba (Password '123' para rápido)
INSERT INTO usuarios (nombre, correo, password, rol) VALUES 
('Usuario de Prueba', 'test@ferreclick.com', '123', 'cliente'),
('Admin FerreClick', 'admin@ferreclick.com', '123', 'admin');

-- Los 8 productos con los que estabas probando en tu código
INSERT INTO productos (nombre, precio, stock, imagen_url, categoria) VALUES 
('Taladro Percutor DeWalt 20V MAX', 3299.00, 15, 'https://cdn.homedepot.com.mx/productos/196774/196774-d.jpg', 'Herramientas Eléctricas'),
('Martillo BOMVINK 16oz Fibra', 250.00, 30, 'https://m.media-amazon.com/images/I/619KG0kvooL._AC_SX679_.jpg', 'Herramientas Manuales'),
('Juego de Brocas (10 piezas)', 450.00, 25, 'https://m.media-amazon.com/images/I/81gy2PWG5lL._AC_SY300_SX300_QL70_ML2_.jpg', 'Accesorios'),
('Sierra Circular Makita 7-1/4', 2850.00, 8, 'https://via.placeholder.com/150', 'Herramientas Eléctricas'),
('Pinzas de Corte Profesional 8"', 195.00, 40, 'https://via.placeholder.com/150', 'Herramientas Manuales'),
('Esmeriladora Angular Black+Decker', 1380.00, 12, 'https://via.placeholder.com/150', 'Herramientas Eléctricas'),
('Llave Stilson de Aluminio 14"', 410.00, 18, 'https://via.placeholder.com/150', 'Herramientas Manuales'),
('Cinta Métrica Stanley 8 metros', 215.00, 50, 'https://via.placeholder.com/150', 'Medición');
