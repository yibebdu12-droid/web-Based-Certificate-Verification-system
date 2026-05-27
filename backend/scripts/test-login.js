// Test login directly
const bcrypt = require('./backend/node_modules/bcryptjs');
const mysql = require('./backend/node_modules/mysql2/promise');
require('./backend/node_modules/dotenv').config({ path: './backend/.env' });

async function testLogin() {
  console.log('=================================');
  console.log('Testing Login System');
  console.log('=================================\n');

  try {
    // Connect to database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'verification_system'
    });

    console.log('✓ Connected to database\n');

    // Get admin user
    const [users] = await connection.execute(
      'SELECT * FROM users WHERE username = ?',
      ['admin']
    );

    if (users.length === 0) {
      console.log('✗ Admin user NOT found in database!');
      console.log('Run: node backend/setup-admin.js\n');
      await connection.end();
      return;
    }

    const user = users[0];
    console.log('✓ Admin user found:');
    console.log('  ID:', user.id);
    console.log('  Username:', user.username);
    console.log('  Email:', user.email);
    console.log('  Role:', user.role);
    console.log('  Status:', user.status);
    console.log('  Password Hash:', user.password_hash.substring(0, 20) + '...\n');

    // Test password
    const testPassword = 'sura01@KEBE';
    console.log('Testing password:', testPassword);
    
    const isMatch = await bcrypt.compare(testPassword, user.password_hash);
    
    if (isMatch) {
      console.log('✓ Password is CORRECT!\n');
      console.log('Login should work with:');
      console.log('  Username: admin');
      console.log('  Password: sura01@KEBE\n');
    } else {
      console.log('✗ Password is INCORRECT!\n');
      console.log('Regenerating password...\n');
      
      const newHash = bcrypt.hashSync(testPassword, 10);
      await connection.execute(
        'UPDATE users SET password_hash = ? WHERE username = ?',
        [newHash, 'admin']
      );
      
      console.log('✓ Password updated successfully!');
      console.log('Try logging in again with:');
      console.log('  Username: admin');
      console.log('  Password: sura01@KEBE\n');
    }

    await connection.end();
    console.log('=================================');

  } catch (error) {
    console.error('✗ Error:', error.message);
    console.error('\nCheck:');
    console.error('1. MySQL is running');
    console.error('2. Database exists');
    console.error('3. .env file is configured correctly\n');
  }
}

testLogin();
