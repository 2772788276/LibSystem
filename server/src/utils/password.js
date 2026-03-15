const crypto = require('crypto');

function hashPassword(password, options = {}) {
  const iterations = options.iterations ?? 120000;
  const salt = options.salt ?? crypto.randomBytes(16).toString('hex');
  const keyLen = 32;
  const digest = 'sha256';

  const hash = crypto.pbkdf2Sync(password, salt, iterations, keyLen, digest).toString('hex');
  return { salt, iterations, digest, hash };
}

function verifyPassword(password, stored) {
  const { salt, iterations, digest, hash } = stored;
  const computed = crypto
    .pbkdf2Sync(password, salt, Number(iterations), 32, digest || 'sha256')
    .toString('hex');
  return crypto.timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(hash, 'hex'));
}

module.exports = { hashPassword, verifyPassword };
