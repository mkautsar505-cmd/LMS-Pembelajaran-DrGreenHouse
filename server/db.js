const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL;
if (process.env.VERCEL && !databaseUrl) {
    throw new Error('DATABASE_URL wajib diatur di Vercel untuk menghubungkan PostgreSQL.');
}
const poolMax = Number(process.env.DB_POOL_MAX || (process.env.VERCEL ? 2 : 10));
const pool = new Pool({
    ...(databaseUrl
        ? { connectionString: databaseUrl }
        : {
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT || 5432),
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD
        }),
    max: poolMax,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

pool.on('error', error => {
    console.error('Unexpected PostgreSQL pool error:', error.message);
});

module.exports = pool;
