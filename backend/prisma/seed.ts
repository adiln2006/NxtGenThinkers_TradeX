import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const traderEmail = 'trader@example.com';
  const followerEmail = 'follower@example.com';

  // Create Trader
  const trader = await prisma.user.upsert({
    where: { email: traderEmail },
    update: {},
    create: {
      email: traderEmail,
      password: hashedPassword,
      role: UserRole.PRO,
      riskScore: 75,
    },
  });

  console.log({ trader });

  // Create Follower
  const follower = await prisma.user.upsert({
    where: { email: followerEmail },
    update: {},
    create: {
      email: followerEmail,
      password: hashedPassword,
      role: UserRole.FOLLOWER,
      riskScore: 30,
    },
  });

  console.log({ follower });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
