import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const SCHEMA_PATH = path.join(process.cwd(), 'src', 'database', 'schema.sql');

async function initializeDatabase() {
  console.log('🚀 Starting Database Initialization...');

  // 1. Check if Schema File Exists
  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error(`❌ Schema file not found at: ${SCHEMA_PATH}`);
    process.exit(1);
  }

  // 2. Initial connection (no database selected yet to ensure we can create it)
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true // Crucial for running the entire file at once
  };

  let connection;

  try {
    connection = await mysql.createConnection(connectionConfig);
    console.log('✅ Connected to MySQL Server.');

    // 3. Read and Clean Schema
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    
    // We run the multiple statements at once because mysql2 supports it
    console.log('📦 Executing schema.sql...');
    await connection.query(schemaSql);
    
    console.log('✨ Database "room_booking_db" initialized successfully!');
    console.log('🔑 Admin account seeded: admin@rbs.com / Admin@1234');

  } catch (error) {
    console.error('❌ Critical Error during Initialization:');
    if (error.code === 'ECONNREFUSED') {
      console.error('   Could not connect to MySQL. Ensure the MySQL service is running and accessible.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   Access denied for user. Please check DB_USER and DB_PASSWORD in your .env file.');
    } else {
      console.error(`   ${error.message}`);
    }
  } finally {
    if (connection) await connection.end();
    console.log('🔌 Connection closed.');
  }
}

initializeDatabase();
