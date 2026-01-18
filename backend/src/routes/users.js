const express = require('express');
const { prisma } = require('../db');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { fullName: 'asc' },
    select: { id: true, email: true, fullName: true, role: true }
  });
  return res.json(users);
}));

module.exports = { usersRouter: router };
