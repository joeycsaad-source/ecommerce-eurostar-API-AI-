const bcrypt = require('bcryptjs');
const { users, getNextUserId } = require('../models/memoryStore');

function findByUsername(username) {
  return users.find((u) => u.username === username);
}

function findByEmail(email) {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function findByUsernameOrEmail(identifier) {
  const byUsername = findByUsername(identifier);
  if (byUsername) return byUsername;
  return findByEmail(identifier);
}

function createUser({ username, email, password }) {
  const passwordHash = bcrypt.hashSync(password, 10);
  const user = {
    id: getNextUserId(),
    username,
    email: email.toLowerCase(),
    passwordHash,
  };
  users.push(user);
  return user;
}

function verifyPassword(user, password) {
  return bcrypt.compareSync(password, user.passwordHash);
}

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
  };
}

module.exports = {
  findByUsername,
  findByEmail,
  findByUsernameOrEmail,
  createUser,
  verifyPassword,
  toPublicUser,
};
