const mysql = require('mysql2/promise');
const { config } = require('../config');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  connectionLimit: config.db.connectionLimit,
  timezone: '+08:00',
  charset: 'utf8mb4',
  decimalNumbers: true
});

module.exports = { pool };
