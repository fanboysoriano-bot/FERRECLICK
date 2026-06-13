const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: 'Fanboy271002$', // ⚠️ AQUÍ pon la clave de tu MySQL
    database: 'ferreclick_db'
});

connection.connect(err => {
    if (err) {
        console.error('❌ Error de conexión:', err.message);
        return;
    }
    console.log('✅ ¡Conectado a la base de datos de FerreClick!');
});

module.exports = connection;
