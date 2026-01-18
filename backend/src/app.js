const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');
const { authRouter } = require('./routes/auth');
const { categoriesRouter } = require('./routes/categories');
const { ticketsRouter } = require('./routes/tickets');
const { reportsRouter } = require('./routes/reports');
const { adminRouter } = require('./routes/admin');
const { usersRouter } = require('./routes/users');
const { authRequired } = require('./middleware/auth');
const { requireRole } = require('./middleware/role');
const { errorHandler } = require('./middleware/errorHandler');
const { prisma } = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

let openapiDoc = null;
try {
  const docPath = path.join(__dirname, '..', 'openapi.yaml');
  const raw = fs.readFileSync(docPath, 'utf8');
  openapiDoc = yaml.load(raw);
} catch (err) {
  console.warn('OpenAPI load failed:', err.message);
}

if (openapiDoc) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
} else {
  app.get('/docs', (req, res) => res.status(500).json({ error: 'OpenAPI not available' }));
}

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);

app.get('/api/me', authRequired, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, fullName: true, role: true, createdAt: true }
    });
    return res.json(user);
  } catch (err) {
    return next(err);
  }
});

app.use('/api/categories', authRequired, categoriesRouter);
app.use('/api/tickets', authRequired, ticketsRouter);
app.use('/api/users', authRequired, requireRole('support', 'admin'), usersRouter);
app.use('/api/reports', authRequired, requireRole('support', 'admin'), reportsRouter);
app.use('/api/admin', authRequired, requireRole('admin'), adminRouter);

app.use(errorHandler);

module.exports = { app };
