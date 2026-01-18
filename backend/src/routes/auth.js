const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../db');
const { registerSchema, loginSchema } = require('../validators/auth');
const { asyncHandler } = require('../middleware/asyncHandler');

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      fullName: data.full_name,
      role: 'client'
    }
  });
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing during register');
    return res.status(500).json({ message: 'Ошибка сервера' });
  }
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
  return res.json({ token });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.passwordHash) {
    console.warn('Login failed: user not found or password missing', { email: data.email });
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }
  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) {
    console.warn('Login failed: invalid password', { email: data.email });
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing during login');
    return res.status(500).json({ message: 'Ошибка сервера' });
  }
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
  return res.json({ token });
}));

module.exports = { authRouter: router };
