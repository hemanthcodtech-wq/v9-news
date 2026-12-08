const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

async function init() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  });

  console.log('Connected to MySQL');

  // Create database if not exists
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
  await connection.query(`USE \`${process.env.DB_NAME}\``);
  console.log(`Using database ${process.env.DB_NAME}`);

  // Run schema
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await connection.query(schema);
  console.log('Schema applied');

  // Create default admin
  const adminId = 'admin1';
  const adminName = 'Super Admin';
  const adminEmail = 'admin@v9studionews.com';
  const adminPass = 'V9Studio@50';
  const hash = await bcrypt.hash(adminPass, 10);
  const joinedDate = new Date().toISOString().split('T')[0];

  await connection.query(
    'INSERT IGNORE INTO users (id, name, email, password_hash, role, status, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [adminId, adminName, adminEmail, hash, 'admin', 'active', joinedDate]
  );
  console.log('Admin user created/verified');

  // Seed default categories
  const categories = [
    ['andhra', 'ఆంధ్రప్రదేశ్', '/category/andhra', null, 1, true],
    ['telangana', 'తెలంగాణ', '/category/telangana', null, 2, true],
    ['politics', 'రాజకీయాలు', '/category/politics', null, 3, true],
    ['breaking', 'బ్రేకింగ్ న్యూస్', '/category/breaking', null, 4, true],
    ['crime', 'క్రైమ్', '/category/crime', null, 5, true],
    ['sports', 'క్రీడలు', '/category/sports', null, 6, true],
    ['health', 'ఆరోగ్యం', '/category/health', null, 7, true],
    ['latest', 'తాజా వార్తలు', '/category/latest', null, 8, true],
    ['movies', 'సినిమా', '/category/movies', null, 9, true],
    ['business', 'బిజినెస్', '/category/business', null, 10, true],
    ['national', 'జాతీయం', '/category/national', null, 11, true],
    ['international', 'అంతర్జాతీయం', '/category/international', null, 12, true],
    ['epaper', 'ఈ-పేపర్', '/epaper', null, 13, false]
  ];

  for (const [id, name, catPath, parentId, sortOrder, isHeader] of categories) {
    await connection.query(
      'INSERT IGNORE INTO categories (id, name, path, parent_id, sort_order, is_header) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, catPath, parentId, sortOrder, isHeader]
    );
  }
  console.log('Initial categories seeded');

  await connection.end();
  console.log('Database initialization complete');
}

init().catch(err => {
  console.error('Initialization failed:', err);
  process.exit(1);
});
