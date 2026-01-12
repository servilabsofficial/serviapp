import { PrismaClient, ServiceType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Starting seed...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123456', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@servi.app' },
    update: {},
    create: {
      email: 'demo@servi.app',
      password: hashedPassword,
      name: 'Usuario Demo',
      language: 'es',
    },
  });

  console.log(`✅ Created user: ${user.email}`);

  // Create services
  const services = [
    {
      name: 'Electricidad Casa',
      type: ServiceType.ELECTRICITY,
      provider: 'Iberdrola',
      accountNumber: 'ES12345678901',
    },
    {
      name: 'Agua',
      type: ServiceType.WATER,
      provider: 'Canal de Isabel II',
      accountNumber: 'AG98765432101',
    },
    {
      name: 'Gas Natural',
      type: ServiceType.GAS,
      provider: 'Naturgy',
      accountNumber: 'GN11223344556',
    },
    {
      name: 'Internet Fibra',
      type: ServiceType.INTERNET,
      provider: 'Movistar',
      accountNumber: 'MV555666777',
    },
  ];

  const createdServices = [];
  for (const serviceData of services) {
    const service = await prisma.service.create({
      data: {
        ...serviceData,
        userId: user.id,
      },
    });
    createdServices.push(service);
    console.log(`✅ Created service: ${service.name}`);
  }

  // Create invoices for the last 6 months
  const now = new Date();
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  for (let i = 0; i < 6; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    const period = `${monthName} ${year}`;

    for (const service of createdServices) {
      const baseAmounts: Record<ServiceType, number> = {
        [ServiceType.ELECTRICITY]: 85,
        [ServiceType.WATER]: 35,
        [ServiceType.GAS]: 45,
        [ServiceType.INTERNET]: 55,
        [ServiceType.PHONE]: 25,
        [ServiceType.OTHER]: 30,
      };

      const baseAmount = baseAmounts[service.type];
      const randomVariation = (Math.random() - 0.5) * baseAmount * 0.3;
      const amount = Math.round((baseAmount + randomVariation) * 100) / 100;

      const dueDate = new Date(date.getFullYear(), date.getMonth(), 15);
      const isPaid = i > 0; // Current month is unpaid
      const paidAt = isPaid ? new Date(date.getFullYear(), date.getMonth(), Math.floor(Math.random() * 10) + 5) : null;

      await prisma.invoice.create({
        data: {
          userId: user.id,
          serviceId: service.id,
          amount,
          dueDate,
          paidAt,
          isPaid,
          period,
        },
      });
    }
    console.log(`✅ Created invoices for: ${period}`);
  }

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
