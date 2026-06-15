const bcrypt = require('bcryptjs');

const users = [];
const products = [];
const orders = [];

let nextUserId = 1;
let nextProductId = 1;
let nextOrderId = 1;

function seedData() {
  const passwordHash = bcrypt.hashSync('password123', 10);

  const seedUsers = [
    { username: 'alice', email: 'alice@example.com' },
    { username: 'bob', email: 'bob@example.com' },
    { username: 'carol', email: 'carol@example.com' },
  ];

  seedUsers.forEach((u) => {
    users.push({
      id: nextUserId++,
      username: u.username,
      email: u.email,
      passwordHash,
    });
  });

  const seedProducts = [
    { name: 'Wireless Headphones', price: 79.99 },
    { name: 'Smart Watch', price: 149.99 },
    { name: 'USB-C Hub', price: 39.99 },
  ];

  seedProducts.forEach((p) => {
    products.push({
      id: nextProductId++,
      name: p.name,
      price: p.price,
    });
  });
}

seedData();

module.exports = {
  users,
  products,
  orders,
  getNextUserId: () => nextUserId++,
  getNextOrderId: () => nextOrderId++,
};
