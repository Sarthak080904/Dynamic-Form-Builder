require('dotenv').config();

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const sqlFile = path.join(__dirname, 'schema.sql');

// If DATABASE_URL is provided (Render, Railway, etc.), use it directly —
// this connects straight to the existing managed database without trying
// to create a new one (free-tier Postgres providers don't allow that).
// Falls back to individual PG* vars for local development.
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    }
  : {
      user: process.env.PGUSER || 'postgres',
      host: process.env.PGHOST || 'localhost',
      database: process.env.PGDATABASE || 'postgres',
      password: process.env.PGPASSWORD || 'postgres',
      port: Number(process.env.PGPORT || 5432),
    };

async function initializeDatabase() {
  const pool = new Pool(poolConfig);

  try {
    const tablesCheck = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name IN ('forms', 'form_fields', 'form_responses', 'response_data')
    `);

    if (tablesCheck.rows.length < 4) {
      console.log('Initializing missing database schema...');
      const schemaSQL = fs.readFileSync(sqlFile, 'utf8');
      await pool.query(schemaSQL);
    } else {
      console.log('All tables already exist - skipping schema creation');
    }

    console.log('Database ready');
    return pool;
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

module.exports = initializeDatabase;
