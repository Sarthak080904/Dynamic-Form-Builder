require('dotenv').config();

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const poolConfig = {
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  port: Number(process.env.PGPORT || 5432),
};

const targetDatabase = process.env.FORM_BUILDER_DB || 'form_builder_2';
const sqlFile = path.join(__dirname, 'schema.sql');

async function initializeDatabase() {
  const adminPool = new Pool(poolConfig);
  
  try {
    // Check if database exists
    const dbCheck = await adminPool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDatabase]
    );

    if (dbCheck.rows.length === 0) {
      console.log(`Creating database: ${targetDatabase}`);
      await adminPool.query(`CREATE DATABASE "${targetDatabase}"`);
    }

    // Connect to our target database
    const pool = new Pool({
      ...poolConfig,
      database: targetDatabase,
    });

    // Check if tables exist
    // In your db.js, modify the initialization check:
const tablesCheck = await pool.query(`
  SELECT table_name 
  FROM information_schema.tables 
  WHERE table_schema = 'public'
  AND table_name IN ('forms', 'form_fields', 'form_responses', 'response_data')
`);

// Only run schema if any tables are missing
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
  } finally {
    await adminPool.end();
  }
}

module.exports = initializeDatabase;
