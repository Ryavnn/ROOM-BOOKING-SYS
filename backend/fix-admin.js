import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

async function fixAdminPassword() {
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'room_booking_db'
  };

  try {
    const connection = await mysql.createConnection(connectionConfig);
    console.log('Connected to DB');
    
    // Check current admin
    const [rows] = await connection.query('SELECT * FROM users WHERE email = ?', ['admin@rbs.com']);
    console.log('Current Admin record:', rows[0]);

    if (rows.length > 0) {
       // Update the password hash
       const hash = '$2b$10$LJED9CC24pfk8Ny5hhOLd.34z7GiBUhz.QTbqOMVjxaof302aOFFe';
       await connection.query('UPDATE users SET password = ? WHERE email = ?', [hash, 'admin@rbs.com']);
       console.log('Admin password updated successfully');
    } else {
       console.log('Admin user not found!');
    }
    await connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

fixAdminPassword();
