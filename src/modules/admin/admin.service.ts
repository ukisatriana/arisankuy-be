import { Injectable } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getUsers(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          reputationScore: true,
          createdAt: true,
          _count: { select: { groupMembers: true, payments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async getGroups(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.group.findMany({
        skip,
        take: limit,
        include: {
          admin: { select: { id: true, name: true, email: true } },
          _count: { select: { members: true, payments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.group.count(),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async banUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.BANNED },
      select: { id: true, name: true, status: true },
    });
  }

  async unbanUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.ACTIVE },
      select: { id: true, name: true, status: true },
    });
  }

  async getStats() {
    const [
      totalUsers,
      activeUsers,
      bannedUsers,
      totalGroups,
      activeGroups,
      totalPayments,
      totalPaid,
      totalPending,
      totalLotteries,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { status: 'BANNED' } }),
      this.prisma.group.count(),
      this.prisma.group.count({ where: { isActive: true } }),
      this.prisma.payment.count(),
      this.prisma.payment.count({ where: { status: 'PAID' } }),
      this.prisma.payment.count({ where: { status: 'PENDING' } }),
      this.prisma.lottery.count(),
    ]);

    return {
      users: { total: totalUsers, active: activeUsers, banned: bannedUsers },
      groups: { total: totalGroups, active: activeGroups },
      payments: { total: totalPayments, paid: totalPaid, pending: totalPending },
      lotteries: { total: totalLotteries },
    };
  }
}
