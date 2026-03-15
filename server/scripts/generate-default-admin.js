const { hashPassword } = require('../src/utils/password');

const username = 'admin';
const password = 'Admin123!';

const passwordInfo = hashPassword(password);

console.log('默认管理员信息：');
console.log('- 用户名：admin');
console.log('- 密码：Admin123!');
console.log();
console.log('插入 SQL：');
console.log(`INSERT INTO admin_users (username, password_salt, password_hash, password_iterations, status) VALUES ('${username}', '${passwordInfo.salt}', '${passwordInfo.hash}', ${passwordInfo.iterations}, 1);`);
