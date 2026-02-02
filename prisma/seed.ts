import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@example.com',
      password_hash: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log({ admin });

  // Create Pharmacy User
  const pharmPassword = await bcrypt.hash('pharm123', 10);
  const pharmUser = await prisma.user.upsert({
    where: { email: 'pharmacy@example.com' },
    update: {},
    create: {
      name: 'Pharma Owner',
      email: 'pharmacy@example.com',
      password_hash: pharmPassword,
      role: Role.PHARMACY,
    },
  });
  console.log({ pharmUser });

  // Create Sample Drugs
  const drugs = [
    { generic_name: 'Paracetamol', brand_name: 'Panadol', form: 'Tablet', strength: '500mg' },
    { generic_name: 'Ibuprofen', brand_name: 'Advil', form: 'Tablet', strength: '200mg' },
    { generic_name: 'Amoxicillin', brand_name: 'Amoxil', form: 'Capsule', strength: '500mg' },
    { generic_name: 'Cetirizine', brand_name: 'Zyrtec', form: 'Tablet', strength: '10mg' },
  ];

  for (const d of drugs) {
    const drug = await prisma.drug.create({
      data: {
        ...d,
        searchable_text: `${d.generic_name} ${d.brand_name} ${d.form} ${d.strength}`.toLowerCase(),
      },
    });
    console.log(`Created drug: ${drug.generic_name}`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
