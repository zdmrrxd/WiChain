import { PrismaClient, HotspotStatus, PaymentStatus, SessionStatus, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const ids = {
  user: '11111111-1111-4111-8111-111111111111',
  owner: '22222222-2222-4222-8222-222222222222',
  admin: '33333333-3333-4333-8333-333333333333',
  hotspotOne: '44444444-4444-4444-8444-444444444444',
  hotspotTwo: '55555555-5555-4555-8555-555555555555',
  packageOne: '66666666-6666-4666-8666-666666666666',
  packageTwo: '77777777-7777-4777-8777-777777777777',
  purchase: '88888888-8888-4888-8888-888888888888',
  session: '99999999-9999-4999-8999-999999999999',
  rating: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  transaction: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
};

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  await prisma.rating.deleteMany();
  await prisma.session.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.package.deleteMany();
  await prisma.hotspot.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      {
        id: ids.user,
        name: 'Demo User',
        email: 'user@demo.local',
        passwordHash,
        walletAddress: '0x1000000000000000000000000000000000000001',
        role: UserRole.USER
      },
      {
        id: ids.owner,
        name: 'Demo Node Owner',
        email: 'owner@demo.local',
        passwordHash,
        walletAddress: '0x2000000000000000000000000000000000000002',
        role: UserRole.NODE_OWNER
      },
      {
        id: ids.admin,
        name: 'Demo Admin',
        email: 'admin@demo.local',
        passwordHash,
        walletAddress: '0x3000000000000000000000000000000000000003',
        role: UserRole.ADMIN
      }
    ]
  });

  await prisma.hotspot.createMany({
    data: [
      {
        id: ids.hotspotOne,
        ownerId: ids.owner,
        title: 'Kizilay Fiber Balcony',
        description: 'Fast shared fiber connection near cafes and coworking spots.',
        city: 'Ankara',
        address: 'Kizilay Mahallesi, Demo Sokak 12',
        latitude: 39.9208,
        longitude: 32.8541,
        pricePerHour: '1.50',
        downloadSpeed: '180',
        uploadSpeed: '45',
        isOnline: true,
        status: HotspotStatus.ACTIVE
      },
      {
        id: ids.hotspotTwo,
        ownerId: ids.owner,
        title: 'Bahcelievler Mesh Node',
        description: 'Stable neighborhood hotspot with indoor and street coverage.',
        city: 'Ankara',
        address: 'Bahcelievler 7. Cadde 24',
        latitude: 39.9262,
        longitude: 32.8297,
        pricePerHour: '1.00',
        downloadSpeed: '90',
        uploadSpeed: '20',
        isOnline: false,
        status: HotspotStatus.OFFLINE
      }
    ]
  });

  await prisma.package.createMany({
    data: [
      {
        id: ids.packageOne,
        hotspotId: ids.hotspotOne,
        name: '1 Hour',
        durationMinutes: 60,
        priceUsd: '1.50',
        priceNativeToken: '0.050000000000000000',
        maxDevices: 1,
        isActive: true
      },
      {
        id: ids.packageTwo,
        hotspotId: ids.hotspotOne,
        name: '3 Hours',
        durationMinutes: 180,
        priceUsd: '4.00',
        priceNativeToken: '0.120000000000000000',
        maxDevices: 2,
        isActive: true
      }
    ]
  });

  await prisma.purchase.create({
    data: {
      id: ids.purchase,
      userId: ids.user,
      packageId: ids.packageOne,
      txHash: `0x${'1'.repeat(64)}`,
      paymentStatus: PaymentStatus.CONFIRMED,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      createdAt: yesterday
    }
  });

  await prisma.session.create({
    data: {
      id: ids.session,
      userId: ids.user,
      purchaseId: ids.purchase,
      hotspotId: ids.hotspotOne,
      startedAt: yesterday,
      endedAt: new Date(yesterday.getTime() + 60 * 60 * 1000),
      remainingSeconds: 0,
      status: SessionStatus.ENDED,
      createdAt: yesterday
    }
  });

  await prisma.rating.create({
    data: {
      id: ids.rating,
      userId: ids.user,
      hotspotId: ids.hotspotOne,
      purchaseId: ids.purchase,
      score: 5,
      comment: 'Fast and stable demo connection.',
      createdAt: now
    }
  });

  console.log('Seeded demo users: user@demo.local, owner@demo.local, admin@demo.local');
  console.log('All demo passwords: Password123!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
