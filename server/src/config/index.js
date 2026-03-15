const path = require('path');

const dotenv = require('dotenv');

dotenv.config({ path: path.join(process.cwd(), '.env') });

function getEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === null || value === '') return fallback;
  return value;
}

const config = {
  port: Number(getEnv('PORT', '3001')),
  db: {
    host: getEnv('DB_HOST', '127.0.0.1'),
    port: Number(getEnv('DB_PORT', '3306')),
    user: getEnv('DB_USER', 'root'),
    password: getEnv('DB_PASSWORD', ''),
    database: getEnv('DB_NAME', 'libsystem'),
    connectionLimit: Number(getEnv('DB_CONNECTION_LIMIT', '10'))
  },
  jwt: {
    secret: getEnv('JWT_SECRET', 'change_me'),
    expiresIn: getEnv('JWT_EXPIRES_IN', '7d')
  },
  adminInitSecret: getEnv('ADMIN_INIT_SECRET', '')
};

module.exports = { config };
