// scripts/hashPassword.js
// Run: node scripts/hashPassword.js yourPasswordHere
// Prints a bcrypt hash you can paste into sql/seed.sql

const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
    console.log('Usage: node scripts/hashPassword.js <password>');
    process.exit(1);
}

bcrypt.hash(password, 10).then(hash => {
    console.log('Hash:', hash);
});
