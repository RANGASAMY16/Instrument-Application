const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');

router.post('/add', async (req, res) => {
  const { userId, productId } = req.body;
  try {
    let cartItem = await Cart.findOne({ userId, productId });
    if (cartItem) {
      cartItem.quantity += 1;
      await cartItem.save();
    } else {
      cartItem = new Cart({ userId, productId, quantity: 1 });
      await cartItem.save();
    }
    res.json(cartItem);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', err });
  }
});

router.get('/', async (req, res) => {
  const { userId } = req.query;
  try {
    const cart = await Cart.find({ userId }).populate('productId');
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', err });
  }
});

router.delete('/remove', async (req, res) => {
  const { id } = req.body;
  try {
    await Cart.findByIdAndDelete(id);
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server Error', err });
  }
});

module.exports = router;
