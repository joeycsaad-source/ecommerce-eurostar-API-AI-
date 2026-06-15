const checkoutService = require('../services/checkout.service');

function checkout(req, res, next) {
  try {
    const result = checkoutService.checkout(req.user.id, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { checkout };
