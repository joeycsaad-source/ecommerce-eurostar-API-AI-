const { products, orders, getNextOrderId } = require('../models/memoryStore');

const PAYMENT_METHODS = ['cash', 'credit_card'];
const CASH_DISCOUNT_RATE = 0.1;

function findProductById(productId) {
  return products.find((p) => p.id === Number(productId));
}

function checkout(userId, { productId, quantity, paymentMethod }) {
  if (productId === undefined || productId === null) {
    const err = new Error('productId is required');
    err.status = 400;
    throw err;
  }

  if (!paymentMethod) {
    const err = new Error('paymentMethod is required');
    err.status = 400;
    throw err;
  }

  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    const err = new Error('paymentMethod must be cash or credit_card');
    err.status = 400;
    throw err;
  }

  const qty = quantity === undefined ? 1 : Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    const err = new Error('quantity must be a positive integer');
    err.status = 400;
    throw err;
  }

  const product = findProductById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }

  const subtotal = roundMoney(product.price * qty);
  const discount =
    paymentMethod === 'cash' ? roundMoney(subtotal * CASH_DISCOUNT_RATE) : 0;
  const total = roundMoney(subtotal - discount);

  const order = {
    id: getNextOrderId(),
    userId,
    productId: product.id,
    productName: product.name,
    quantity: qty,
    unitPrice: product.price,
    paymentMethod,
    subtotal,
    discount,
    total,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);

  return { order };
}

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

module.exports = { checkout, findProductById, PAYMENT_METHODS };
