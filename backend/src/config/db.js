const mysql = require('mysql2/promise');
require('dotenv').config();

// Grupo de conexiones a MySQL (se reutilizan en cada petición)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
  // En la nube (TiDB Cloud) la conexión debe ir cifrada
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
});

// Horario de México (UTC-6) para CURDATE(), NOW() y las fechas automáticas
pool.on('connection', conn => { conn.query("SET time_zone = '-06:00'"); });

module.exports = pool;
