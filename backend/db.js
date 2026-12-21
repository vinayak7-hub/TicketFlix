const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Reusable MySQL / TiDB Cloud connection pool configured via environment variables.
// No database credentials are hardcoded in source files.
const isSslEnabled = String(process.env.DB_SSL || '').trim().toLowerCase() === 'true';

const rawConnectionLimit = Number(process.env.DB_CONNECTION_LIMIT);
const connectionLimit =
  Number.isInteger(rawConnectionLimit) && rawConnectionLimit > 0
    ? rawConnectionLimit
    : 5;

const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ticketflix',
  waitForConnections: true,
  connectionLimit,
  queueLimit: 0,
  dateStrings: false,
  timezone: '+05:30',
  connectTimeout: 10000
};

if (isSslEnabled) {
  // TiDB Cloud Starter requires TLS 1.2+ with certificate verification.
  // Uses Node.js's built-in root CA store (which includes ISRG Root X1) so
  // no local CA file bundling is required on Vercel.
  poolConfig.ssl = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  };
} else {
  // Required for local MySQL 8.0 non-TLS caching_sha2_password authentication.
  poolConfig.allowPublicKeyRetrieval = true;
}

const pool = mysql.createPool(poolConfig);

/**
 * Verifies live connectivity to the configured MySQL database.
 */
async function testConnection() {
  const [rows] = await pool.query('SELECT DATABASE() AS db_name, VERSION() AS mysql_version');
  return rows[0];
}

module.exports = {
  pool,
  testConnection
};
