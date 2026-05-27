const bcrypt = require('bcryptjs');

// Password to hash
const password = 'sura01@KEBE';

// Generate hash with 10 salt rounds
const hash = bcrypt.hashSync(password, 10);

console.log('=================================');
console.log('Password Hash Generator');
console.log('=================================');
console.log('Password:', password);
console.log('Hash:', hash);
console.log('=================================');
console.log('\nSQL Insert Statement:');
console.log(`
INSERT INTO users (username, email, password_hash, role, full_name, status) 
VALUES ('admin', 'admin@moe.gov', '${hash}', 'ADMIN', 'System Administrator', 'ACTIVE');
`);
console.log('=================================');

// Verify the hash works
const isValid = bcrypt.compareSync(password, hash);
console.log('Hash verification:', isValid ? '✓ Valid' : '✗ Invalid');
console.log('=================================');
