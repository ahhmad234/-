const express = require('express');
const { prisma } = require('../db');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  return res.json(categories);
}));

module.exports = { categoriesRouter: router };
