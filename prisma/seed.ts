/**
 * ArisanKuy — Prisma Seed
 *
 * Accounts (all passwords: Password123!):
 *   Admin  : admin@arisankuy.com   / +6281200000000
 *   User 1 : budi@arisankuy.com    / +6281211111111
 *   User 2 : siti@arisankuy.com    / +6281222222222
 *   User 3 : andi@arisankuy.com    / +6281233333333
 *   User 4 : dewi@arisankuy.com    / +6281244444444
 *   User 5 : riko@arisankuy.com    / +6281255555555
 */

import { PrismaClient, UserRole, UserStatus, GroupType, GroupFrequency, MemberStatus, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;
const DEFAULT_PASSWORD = 'Password123!';

async function main() {
  console.log('🌱 Starting seed...');

  // ─── Cleanup (order matters due to FK) ─────────────────────────────────────
  await prisma.notification.deleteMany();
  await prisma.lottery.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.group.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleared existing data');

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS);

  // ─── Users ──────────────────────────────────────────────────────────────────
  const [admin, budi, siti, andi, dewi, riko] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Admin ArisanKuy',
        phone: '+6281200000000',
        email: 'admin@arisankuy.com',
        password: hashedPassword,
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        reputationScore: 100,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Budi Santoso',
        phone: '+6281211111111',
        email: 'budi@arisankuy.com',
        password: hashedPassword,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        reputationScore: 95,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Siti Rahayu',
        phone: '+6281222222222',
        email: 'siti@arisankuy.com',
        password: hashedPassword,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        reputationScore: 100,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Andi Wijaya',
        phone: '+6281233333333',
        email: 'andi@arisankuy.com',
        password: hashedPassword,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        reputationScore: 88,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Dewi Kusuma',
        phone: '+6281244444444',
        email: 'dewi@arisankuy.com',
        password: hashedPassword,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        reputationScore: 100,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Riko Prasetyo',
        phone: '+6281255555555',
        email: 'riko@arisankuy.com',
        password: hashedPassword,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        reputationScore: 72,
      },
    }),
  ]);

  console.log(`✅ Created ${6} users`);

  // ─── Groups ─────────────────────────────────────────────────────────────────
  const [groupArisan, groupPKK, groupBarang] = await Promise.all([
    // Group 1: Arisan Keluarga — admin is budi
    prisma.group.create({
      data: {
        name: 'Arisan Keluarga Bahagia',
        description: 'Arisan rutin bulanan keluarga besar RT 03 RW 07',
        type: GroupType.ARISAN_UANG,
        frequency: GroupFrequency.MONTHLY,
        amount: 500000,
        maxMembers: 10,
        isActive: true,
        adminId: budi.id,
      },
    }),
    // Group 2: Arisan PKK — admin is siti
    prisma.group.create({
      data: {
        name: 'Arisan Ibu PKK RT 05',
        description: 'Arisan mingguan ibu-ibu PKK setiap Jumat',
        type: GroupType.ARISAN_UANG,
        frequency: GroupFrequency.WEEKLY,
        amount: 100000,
        maxMembers: 8,
        isActive: true,
        adminId: siti.id,
      },
    }),
    // Group 3: Arisan Barang — admin is andi
    prisma.group.create({
      data: {
        name: 'Arisan Barang Elektronik',
        description: 'Arisan barang elektronik pilihan anggota tiap bulan',
        type: GroupType.ARISAN_BARANG,
        frequency: GroupFrequency.MONTHLY,
        amount: 750000,
        maxMembers: 6,
        isActive: true,
        adminId: andi.id,
      },
    }),
  ]);

  console.log(`✅ Created ${3} groups`);

  // ─── Group Members ───────────────────────────────────────────────────────────
  await prisma.groupMember.createMany({
    data: [
      // groupArisan — budi is admin (added via service in real flow but seed directly)
      { groupId: groupArisan.id, userId: budi.id, status: MemberStatus.ACTIVE },
      { groupId: groupArisan.id, userId: siti.id, status: MemberStatus.ACTIVE },
      { groupId: groupArisan.id, userId: andi.id, status: MemberStatus.ACTIVE },
      { groupId: groupArisan.id, userId: dewi.id, status: MemberStatus.ACTIVE },
      { groupId: groupArisan.id, userId: riko.id, status: MemberStatus.ACTIVE },
      // groupPKK — siti is admin
      { groupId: groupPKK.id, userId: siti.id, status: MemberStatus.ACTIVE },
      { groupId: groupPKK.id, userId: dewi.id, status: MemberStatus.ACTIVE },
      { groupId: groupPKK.id, userId: budi.id, status: MemberStatus.ACTIVE },
      // groupBarang — andi is admin
      { groupId: groupBarang.id, userId: andi.id, status: MemberStatus.ACTIVE },
      { groupId: groupBarang.id, userId: riko.id, status: MemberStatus.ACTIVE },
      { groupId: groupBarang.id, userId: budi.id, status: MemberStatus.PENDING },
    ],
  });

  console.log(`✅ Created group members`);

  // ─── Payments — groupArisan (3 periods) ────────────────────────────────────
  const members = [budi, siti, andi, dewi, riko];
  const periods = ['2026-03', '2026-04', '2026-05'];
  const paymentData: Parameters<typeof prisma.payment.create>[0]['data'][] = [];

  for (const period of periods) {
    for (const member of members) {
      let paymentStatus: PaymentStatus;
      let paidAt: Date | null = null;

      if (period === '2026-03') {
        // All paid for March
        paymentStatus = PaymentStatus.PAID;
        paidAt = new Date(`${period}-10T10:00:00Z`);
      } else if (period === '2026-04') {
        // April: most paid, riko overdue
        if (member.id === riko.id) {
          paymentStatus = PaymentStatus.OVERDUE;
        } else {
          paymentStatus = PaymentStatus.PAID;
          paidAt = new Date(`${period}-08T09:30:00Z`);
        }
      } else {
        // May (current): budi & siti paid, rest pending
        if (member.id === budi.id || member.id === siti.id) {
          paymentStatus = PaymentStatus.PAID;
          paidAt = new Date(`${period}-05T08:00:00Z`);
        } else {
          paymentStatus = PaymentStatus.PENDING;
        }
      }

      paymentData.push({
        groupId: groupArisan.id,
        userId: member.id,
        amount: 500000,
        status: paymentStatus,
        period,
        paidAt,
        note: paidAt ? 'Pembayaran lunas' : null,
      });
    }
  }

  await prisma.payment.createMany({ data: paymentData as any });
  console.log(`✅ Created ${paymentData.length} payments for groupArisan`);

  // ─── Payments — groupPKK (last 2 weeks) ─────────────────────────────────────
  const pkkMembers = [siti, dewi, budi];
  const pkkPeriods = ['2026-W21', '2026-W22'];

  for (const period of pkkPeriods) {
    for (const member of pkkMembers) {
      const isPaid = period === '2026-W21' || member.id === siti.id;
      await prisma.payment.create({
        data: {
          groupId: groupPKK.id,
          userId: member.id,
          amount: 100000,
          status: isPaid ? PaymentStatus.PAID : PaymentStatus.PENDING,
          period,
          paidAt: isPaid ? new Date('2026-05-20T10:00:00Z') : null,
        },
      });
    }
  }

  console.log(`✅ Created PKK payments`);

  // ─── Lotteries ───────────────────────────────────────────────────────────────
  await prisma.lottery.createMany({
    data: [
      {
        groupId: groupArisan.id,
        winnerId: siti.id,
        period: '2026-03',
        drawDate: new Date('2026-03-31T20:00:00Z'),
      },
      {
        groupId: groupArisan.id,
        winnerId: andi.id,
        period: '2026-04',
        drawDate: new Date('2026-04-30T20:00:00Z'),
      },
    ],
  });

  console.log(`✅ Created lotteries`);

  // ─── Notifications ────────────────────────────────────────────────────────────
  const now = new Date();

  await prisma.notification.createMany({
    data: [
      // Welcome notifications
      { userId: budi.id,  title: 'Selamat Datang!', message: 'Akun Anda berhasil dibuat. Selamat bergabung di ArisanKuy!', isRead: true, createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
      { userId: siti.id,  title: 'Selamat Datang!', message: 'Akun Anda berhasil dibuat. Selamat bergabung di ArisanKuy!', isRead: true, createdAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000) },
      { userId: andi.id,  title: 'Selamat Datang!', message: 'Akun Anda berhasil dibuat. Selamat bergabung di ArisanKuy!', isRead: true, createdAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000) },
      { userId: dewi.id,  title: 'Selamat Datang!', message: 'Akun Anda berhasil dibuat. Selamat bergabung di ArisanKuy!', isRead: true, createdAt: new Date(now.getTime() - 22 * 24 * 60 * 60 * 1000) },
      { userId: riko.id,  title: 'Selamat Datang!', message: 'Akun Anda berhasil dibuat. Selamat bergabung di ArisanKuy!', isRead: true, createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000) },
      // Lottery win notifications
      { userId: siti.id, title: '🎉 Kamu Menang Arisan!', message: 'Selamat! Kamu memenangkan arisan periode Maret 2026 di grup Arisan Keluarga Bahagia sebesar Rp 2.500.000', isRead: true, createdAt: new Date('2026-03-31T20:05:00Z') },
      { userId: andi.id, title: '🎉 Kamu Menang Arisan!', message: 'Selamat! Kamu memenangkan arisan periode April 2026 di grup Arisan Keluarga Bahagia sebesar Rp 2.500.000', isRead: true, createdAt: new Date('2026-04-30T20:05:00Z') },
      // Payment reminders
      { userId: andi.id, title: '⏰ Pengingat Pembayaran', message: 'Jatuh tempo iuran Mei 2026 grup Arisan Keluarga Bahagia tinggal 5 hari. Segera lakukan pembayaran.', isRead: false, createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { userId: dewi.id, title: '⏰ Pengingat Pembayaran', message: 'Jatuh tempo iuran Mei 2026 grup Arisan Keluarga Bahagia tinggal 5 hari. Segera lakukan pembayaran.', isRead: false, createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) },
      { userId: riko.id, title: '⚠️ Pembayaran Tertunggak', message: 'Iuran April 2026 kamu di grup Arisan Keluarga Bahagia sudah melewati jatuh tempo. Harap segera bayar.', isRead: false, createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
      // Group notifications
      { userId: budi.id, title: 'Anggota Baru Bergabung', message: 'Riko Prasetyo telah bergabung ke grup Arisan Keluarga Bahagia.', isRead: true, createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000) },
      // Payment confirmed
      { userId: budi.id, title: '✅ Pembayaran Dikonfirmasi', message: 'Pembayaran iuran Mei 2026 kamu di grup Arisan Keluarga Bahagia sebesar Rp 500.000 telah dikonfirmasi.', isRead: false, createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { userId: siti.id, title: '✅ Pembayaran Dikonfirmasi', message: 'Pembayaran iuran Mei 2026 kamu di grup Arisan Keluarga Bahagia sebesar Rp 500.000 telah dikonfirmasi.', isRead: false, createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
    ],
  });

  console.log(`✅ Created notifications`);

  // ─── Summary ─────────────────────────────────────────────────────────────────
  console.log('\n📊 Seed Summary:');
  console.log('─────────────────────────────────────');
  console.log('🔐 Login credentials (all use Password123!):');
  console.log('   Admin  : admin@arisankuy.com');
  console.log('   User 1 : budi@arisankuy.com   (group admin)');
  console.log('   User 2 : siti@arisankuy.com   (group admin)');
  console.log('   User 3 : andi@arisankuy.com   (group admin)');
  console.log('   User 4 : dewi@arisankuy.com');
  console.log('   User 5 : riko@arisankuy.com   (low reputation, overdue payment)');
  console.log('─────────────────────────────────────');
  console.log('📦 Groups:');
  console.log('   • Arisan Keluarga Bahagia (5 members, MONTHLY, Rp 500.000)');
  console.log('   • Arisan Ibu PKK RT 05    (3 members, WEEKLY,  Rp 100.000)');
  console.log('   • Arisan Barang Elektronik (3 active + 1 pending, MONTHLY)');
  console.log('─────────────────────────────────────');
  console.log('✅ Seed complete!\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
