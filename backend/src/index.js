require('dotenv').config();
const { app } = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is required. Set JWT_SECRET in environment.');
  process.exit(1);
}

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Backend listening on ${port}`);
});
