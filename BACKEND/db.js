const mysql = require('mysql2');

// Este código detecta si está en Azure o en tu compu
const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Fanboy271002$',
    database: process.env.DB_NAME || 'ferreclick_db',
    port: process.env.DB_PORT || 3306
});

connection.connect(err => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
        return;
    }
    console.log('✅ ¡Conectado exitosamente!');
});

module.exports = connection;