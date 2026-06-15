const jwt = require('jsonwebtoken');
const config = require('../config');
const userService = require('./user.service');

function login({ username, email, password }) {
  const identifier = username || email;
  if (!identifier || !password) {
    const err = new Error('Username or email and password are required');
    err.status = 400;
    throw err;
  }

  const user = userService.findByUsernameOrEmail(identifier);
  if (!user || !userService.verifyPassword(user, password)) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const token = jwt.sign(
    { userId: user.id, username: user.username },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  return { token, user: userService.toPublicUser(user) };
}

function register({ username, email, password }) {
  if (!username || !email || !password) {
    const err = new Error('Username, email, and password are required');
    err.status = 400;
    throw err;
  }

  if (userService.findByUsername(username)) {
    const err = new Error('Username already taken');
    err.status = 409;
    throw err;
  }

  if (userService.findByEmail(email)) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }

  const user = userService.createUser({ username, email, password });
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  return { token, user: userService.toPublicUser(user) };
}

module.exports = { login, register };
