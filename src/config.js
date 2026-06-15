module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'eurostar-dev-secret-change-in-production',
  jwtExpiresIn: '24h',
};
