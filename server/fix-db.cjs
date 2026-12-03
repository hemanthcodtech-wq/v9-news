const mysql = require('mysql2/promise');
require('dotenv').config();

async function fix() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  // Fix paths
  await connection.query('UPDATE categories SET path = "/category/ap" WHERE id = "ap"');
  await connection.query('UPDATE categories SET path = "/category/national" WHERE id = "national"');
  await connection.query('UPDATE categories SET path = "/category/international" WHERE id = "international"');
  
  // Fix article category IDs
  await connection.query('UPDATE articles SET category_id = "national" WHERE category_id = "india"');
  await connection.query('UPDATE articles SET category_id = "international" WHERE category_id = "world"');
  await connection.query('UPDATE articles SET category_id = "latest" WHERE category_id = "latest"');

  // Make sure some articles are in "latest" for the home page
  await connection.query('UPDATE articles SET category_id = "latest" WHERE category_id = "national" LIMIT 3');
  await connection.query('UPDATE articles SET category_id = "latest" WHERE category_id = "telangana" LIMIT 2');

  await connection.end();
  console.log('Fix applied');
}

fix().catch(console.error);
