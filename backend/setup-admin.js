const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function setupAdmin() {
  const password = 'yibe25';
  const hash = bcrypt.hashSync(password, 10);
  
  console.log('=================================');
  console.log('Admin User Setup');
  console.log('=================================');
  console.log('Password:', password);
  console.log('Generated Hash:', hash);
  console.log('=================================\n');
  
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'verification_system'
    });
    
    console.log('✓ Connected to database\n');
    
    try {
      await connection.execute(
        `INSERT INTO users (username, email, password_hash, role, full_name, status) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        ['admin', 'admin@moe.gov', hash, 'ADMIN', 'System Administrator', 'ACTIVE']
      );
      
      console.log('✓ Admin user created successfully!\n');
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        console.log('⚠ Admin user already exists. Updating password...\n');
        await connection.execute(
          'UPDATE users SET password_hash = ? WHERE username = ?',
          [hash, 'admin']
        );
        console.log('✓ Admin password updated successfully!\n');
      } else {
        throw error;
      }
    }
    
    console.log('=================================');
    console.log('Login Credentials:');
    console.log('=================================');
    console.log('Username: admin');
    console.log('Password: yibe25');
    console.log('Email: admin@moe.gov');
    console.log('Role: ADMIN');
    console.log('=================================\n');
    
    await connection.end();
    
  } catch (error) {
    console.error('✗ Error:', error.message);
    console.error('\nPlease check:');
    console.error('1. MySQL is running');
    console.error('2. Database "verification_system" exists');
    console.error('3. .env file is configured correctly');
    console.error('4. Database credentials are correct\n');
    process.exit(1);
  }
}

setupAdmin();
