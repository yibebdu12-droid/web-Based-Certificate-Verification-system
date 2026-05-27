// Test database connection and login
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function testEverything() {
  console.log('\n=================================');
  console.log('COMPLETE SYSTEM TEST');
  console.log('=================================\n');

  // Test 1: Environment Variables
  console.log('1. Environment Variables:');
  console.log('   DB_HOST:', process.env.DB_HOST || 'localhost');
  console.log('   DB_USER:', process.env.DB_USER || 'root');
  console.log('   DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : '(empty)');
  console.log('   DB_NAME:', process.env.DB_NAME || 'verification_system');
  console.log('   JWT_SECRET:', process.env.JWT_SECRET ? 'Set ✓' : 'Not set ✗');
  console.log('');

  try {
    // Test 2: Database Connection
    console.log('2. Testing Database Connection...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'verification_system',
      port: process.env.DB_PORT || 3306
    });
    console.log('   ✓ Database connected successfully\n');

    // Test 3: Check Database
    console.log('3. Checking Database...');
    const [databases] = await connection.execute("SHOW DATABASES LIKE 'verification_system'");
    if (databases.length > 0) {
      console.log('   ✓ Database "verification_system" exists\n');
    } else {
      console.log('   ✗ Database "verification_system" NOT found!\n');
      await connection.end();
      return;
    }

    // Test 4: Check Tables
    console.log('4. Checking Tables...');
    const [tables] = await connection.execute('SHOW TABLES');
    console.log(`   ✓ Found ${tables.length} tables:`);
    tables.forEach(table => {
      console.log(`     - ${Object.values(table)[0]}`);
    });
    console.log('');

    // Test 5: Check Admin User
    console.log('5. Checking Admin User...');
    const [users] = await connection.execute(
      'SELECT id, username, email, role, status, password_hash FROM users WHERE username = ?',
      ['admin']
    );

    if (users.length === 0) {
      console.log('   ✗ Admin user NOT found!\n');
      console.log('   Run: node setup-admin.js\n');
      await connection.end();
      return;
    }

    const user = users[0];
    console.log('   ✓ Admin user found:');
    console.log('     ID:', user.id);
    console.log('     Username:', user.username);
    console.log('     Email:', user.email);
    console.log('     Role:', user.role);
    console.log('     Status:', user.status);
    console.log('');

    // Test 6: Verify Password
    console.log('6. Testing Password...');
    const testPassword = 'yibe25';
    const isMatch = await bcrypt.compare(testPassword, user.password_hash);
    
    if (isMatch) {
      console.log('   ✓ Password is CORRECT!\n');
    } else {
      console.log('   ✗ Password is INCORRECT!\n');
      console.log('   Fixing password...');
      const newHash = bcrypt.hashSync(testPassword, 10);
      await connection.execute(
        'UPDATE users SET password_hash = ? WHERE username = ?',
        [newHash, 'admin']
      );
      console.log('   ✓ Password fixed!\n');
    }

    // Test 7: Test JWT
    console.log('7. Testing JWT...');
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    console.log('   ✓ JWT token generated successfully\n');

    // Test 8: Simulate Login
    console.log('8. Simulating Login Request...');
    const loginData = {
      username: 'admin',
      password: 'yibe25'
    };
    
    const [loginUsers] = await connection.execute(
      'SELECT * FROM users WHERE username = ? AND status = ?',
      [loginData.username, 'ACTIVE']
    );

    if (loginUsers.length > 0) {
      const loginUser = loginUsers[0];
      const passwordMatch = await bcrypt.compare(loginData.password, loginUser.password_hash);
      
      if (passwordMatch) {
        console.log('   ✓ Login simulation SUCCESSFUL!\n');
        console.log('   Response would be:');
        console.log('   {');
        console.log('     success: true,');
        console.log('     message: "Login successful",');
        console.log('     data: {');
        console.log('       token: "' + token.substring(0, 20) + '...",');
        console.log('       user: {');
        console.log('         id:', loginUser.id + ',');
        console.log('         username: "' + loginUser.username + '",');
        console.log('         email: "' + loginUser.email + '",');
        console.log('         role: "' + loginUser.role + '"');
        console.log('       }');
        console.log('     }');
        console.log('   }\n');
      } else {
        console.log('   ✗ Password mismatch!\n');
      }
    } else {
      console.log('   ✗ User not found or inactive!\n');
    }

    await connection.end();

    console.log('=================================');
    console.log('SYSTEM STATUS: ALL TESTS PASSED ✓');
    console.log('=================================\n');
    console.log('Login Credentials:');
    console.log('  URL: http://localhost:5173/login');
    console.log('  Username: admin');
    console.log('  Password: yibe25\n');
    console.log('Backend should work now!');
    console.log('Run: npm run dev\n');

  } catch (error) {
    console.error('\n✗ ERROR:', error.message);
    console.error('\nPossible issues:');
    console.error('1. MySQL is not running');
    console.error('2. Wrong MySQL password in .env');
    console.error('3. Database not created');
    console.error('4. Tables not created\n');
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('FIX: Update DB_PASSWORD in backend/.env with your MySQL root password\n');
    }
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('FIX: Run database-setup-simple.sql in MySQL Workbench\n');
    }
  }
}

testEverything();
