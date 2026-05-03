const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.district) filter.district = req.query.district;
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', err });
  }
});

router.get('/search', async (req, res) => {
  const { q, district } = req.query;
  try {
    const filter = { name: { $regex: q, $options: 'i' } };
    if (district) filter.district = district;
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', err });
  }
});

module.exports = router;
