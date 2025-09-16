// scripts/createSuperadmin.js

// node src/scripts/createSuperadmin.js admin@gmail.com admin

require("dotenv").config();
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

const SALT_ROUNDS = 10;

const [, , emailArg, passwordArg] = process.argv;

if (!emailArg || !passwordArg) {
  console.error(
    "❌ Usage: node scripts/createSuperadmin.js <email> <password>"
  );
  process.exit(1);
}

const email = emailArg.trim();
const password = passwordArg.trim();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function createSuperadmin() {
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const connection = await pool.getConnection();

  try {
    // Verificar si el usuario ya existe
    const [rows] = await connection.execute(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length > 0) {
      console.log(`⚠️  A user with email ${email} already exists.`);
      return;
    }

    // Insertar usuario superadmin
    await connection.execute(
      `INSERT INTO users (email, password, userTypeId)
       VALUES (?, ?, 1)`,
      [email, hashedPassword]
    );

    console.log(`✅ Superadmin created: ${email}`);
  } finally {
    connection.release();
  }
}

createSuperadmin()
  .catch((err) => {
    console.error("❌ Error creating superadmin:", err.message);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });
