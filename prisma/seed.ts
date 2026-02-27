import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const login = 'admin@example.com';
  const passwordHash = await bcrypt.hash('admin12345', 10);

  const user = await prisma.users.upsert({
    where: { login },
    update: {},
    create: {
      login,
      password: passwordHash,
      role: 'admin',
    },
  });

  console.log('Seed user created:', user.login);
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
