import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DrawLotteryDto } from './dto/draw-lottery.dto';

@Injectable()
export class LotteriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async draw(userId: string, dto: DrawLotteryDto) {
    const group = await this.prisma.group.findUnique({
      where: { id: dto.groupId },
      include: {
        members: {
          where: { status: 'ACTIVE' },
          select: { userId: true },
        },
      },
    });

    if (!group) throw new NotFoundException('Group not found');
    if (group.adminId !== userId) {
      throw new ForbiddenException('Only group admin can draw lottery');
    }

    // Check period not already drawn
    const existing = await this.prisma.lottery.findFirst({
      where: { groupId: dto.groupId, period: dto.period },
    });

    if (existing) {
      throw new BadRequestException(`Lottery for period "${dto.period}" already drawn`);
    }

    const eligibleMembers = group.members;
    if (eligibleMembers.length === 0) {
      throw new BadRequestException('No active members in the group');
    }

    // Cryptographically-safe random index
    const { randomInt } = await import('crypto');
    const winnerIndex = randomInt(0, eligibleMembers.length);
    const winnerId = eligibleMembers[winnerIndex].userId;

    const lottery = await this.prisma.lottery.create({
      data: {
        groupId: dto.groupId,
        winnerId,
        period: dto.period,
      },
      include: {
        winner: { select: { id: true, name: true, avatarUrl: true } },
        group: { select: { id: true, name: true } },
      },
    });

    this.eventEmitter.emit('lottery.finished', { lottery });
    return lottery;
  }

  async getHistory(groupId: string, pagination: PaginationDto) {
    const group = await this.prisma.group.findUnique({ where: { id: groupId } });
    if (!group) throw new NotFoundException('Group not found');

    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.lottery.findMany({
        where: { groupId },
        skip,
        take: limit,
        include: {
          winner: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { drawDate: 'desc' },
      }),
      this.prisma.lottery.count({ where: { groupId } }),
    ]);

    return { data, meta: { page, limit, total } };
  }
}
