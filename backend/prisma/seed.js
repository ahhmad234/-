const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = process.env.SEED_PASSWORD || 'Password123!';

  const users = [
    { email: 'client@example.com', fullName: 'Client User', role: 'client' },
    { email: 'support@example.com', fullName: 'Support User', role: 'support' },
    { email: 'admin@example.com', fullName: 'Admin User', role: 'admin' },
    { email: 'admin@test.ru', fullName: 'Admin Test', role: 'admin', password: 'admin123' },
    { email: 'support@test.ru', fullName: 'Support Test', role: 'support', password: 'support123' },
    { email: 'client@test.ru', fullName: 'Client Test', role: 'client', password: 'client123' }
  ];

  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password || defaultPassword, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: { fullName: user.fullName, role: user.role },
      create: { email: user.email, fullName: user.fullName, role: user.role, passwordHash }
    });
  }

  const categories = ['General', 'Billing', 'Technical', 'Account'];
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
