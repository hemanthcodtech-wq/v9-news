const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  console.log('Connected to MySQL');

  const migrationSql = fs.readFileSync(path.join(__dirname, 'migrate_multi_cat.sql'), 'utf8');
  console.log('Running migration...');
  
  await connection.query(migrationSql);
  
  console.log('Migration successful');
  await connection.end();
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
