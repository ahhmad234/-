const express = require('express');
const { prisma } = require('../db');
const { asyncHandler } = require('../middleware/asyncHandler');
const { updateRoleSchema } = require('../validators/users');

const router = express.Router();

router.get('/users', asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true }
  });
  return res.json(users);
}));

router.patch('/users/:id/role', asyncHandler(async (req, res) => {
  const data = updateRoleSchema.parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role: data.role },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true }
  });
  return res.json(user);
}));

module.exports = { adminRouter: router };
