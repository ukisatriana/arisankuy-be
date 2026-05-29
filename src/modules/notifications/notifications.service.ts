import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where: { userId } }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async createNotification(userId: string, title: string, message: string) {
    return this.prisma.notification.create({
      data: { userId, title, message },
    });
  }

  // ─── Event Listeners ──────────────────────────────────────────────────────

  @OnEvent('payment.updated')
  async handlePaymentUpdated(payload: { payment: { userId: string; period: string; status: string } }) {
    await this.createNotification(
      payload.payment.userId,
      'Payment Updated',
      `Your payment for period ${payload.payment.period} is now ${payload.payment.status}`,
    );
  }

  @OnEvent('lottery.finished')
  async handleLotteryFinished(payload: {
    lottery: { winner: { id: string; name: string }; group: { name: string }; period: string };
  }) {
    await this.createNotification(
      payload.lottery.winner.id,
      'Congratulations! You won the lottery!',
      `You are the winner for ${payload.lottery.group.name} - period ${payload.lottery.period}`,
    );
  }

  @OnEvent('group.member.joined')
  async handleMemberJoined(payload: { groupId: string; userId: string }) {
    const group = await this.prisma.group.findUnique({
      where: { id: payload.groupId },
      select: { adminId: true, name: true },
    });

    if (!group) return;

    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      select: { name: true },
    });

    await this.createNotification(
      group.adminId,
      'New Member Request',
      `${user?.name ?? 'Someone'} wants to join ${group.name}`,
    );
  }
}
