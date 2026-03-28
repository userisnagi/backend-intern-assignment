import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@example.com";
  const adminPass = await bcrypt.hash("Admin123!", 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: adminPass,
      role: Role.ADMIN,
    },
  });
  const userEmail = "user@example.com";
  const userPass = await bcrypt.hash("User123!", 12);
  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      email: userEmail,
      password: userPass,
      role: Role.USER,
    },
  });
  console.log("Seed: admin@example.com / Admin123!  |  user@example.com / User123!");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
