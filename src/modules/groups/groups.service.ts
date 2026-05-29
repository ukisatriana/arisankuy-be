import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Injectable()
export class GroupsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(adminId: string, dto: CreateGroupDto) {
    const group = await this.prisma.group.create({
      data: {
        ...dto,
        adminId,
        members: {
          create: { userId: adminId, status: 'ACTIVE' },
        },
      },
      include: { admin: { select: { id: true, name: true, avatarUrl: true } } },
    });

    this.eventEmitter.emit('group.created', { group });
    return group;
  }

  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.group.findMany({
        where: { isActive: true },
        skip,
        take: limit,
        include: {
          admin: { select: { id: true, name: true, avatarUrl: true } },
          _count: { select: { members: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.group.count({ where: { isActive: true } }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string) {
    const group = await this.prisma.group.findUnique({
      where: { id },
      include: {
        admin: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { members: true } },
      },
    });

    if (!group) throw new NotFoundException('Group not found');
    return group;
  }

  async update(groupId: string, userId: string, dto: UpdateGroupDto) {
    await this.assertAdmin(groupId, userId);

    return this.prisma.group.update({
      where: { id: groupId },
      data: dto,
    });
  }

  async remove(groupId: string, userId: string) {
    await this.assertAdmin(groupId, userId);

    return this.prisma.group.update({
      where: { id: groupId },
      data: { isActive: false },
    });
  }

  // ─── Members ────────────────────────────────────────────────────────────

  async getMembers(groupId: string, pagination: PaginationDto) {
    await this.findOne(groupId);
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.groupMember.findMany({
        where: { groupId },
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, avatarUrl: true, reputationScore: true } },
        },
      }),
      this.prisma.groupMember.count({ where: { groupId } }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async joinGroup(groupId: string, userId: string) {
    const group = await this.findOne(groupId);

    const memberCount = await this.prisma.groupMember.count({
      where: { groupId, status: 'ACTIVE' },
    });

    if (memberCount >= group.maxMembers) {
      throw new BadRequestException('Group is full');
    }

    const existing = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });

    if (existing) throw new BadRequestException('Already a member or pending');

    const member = await this.prisma.groupMember.create({
      data: { groupId, userId },
    });

    this.eventEmitter.emit('group.member.joined', { groupId, userId });
    return member;
  }

  async removeMember(groupId: string, memberId: string, requesterId: string) {
    await this.assertAdmin(groupId, requesterId);

    return this.prisma.groupMember.update({
      where: { groupId_userId: { groupId, userId: memberId } },
      data: { status: 'LEFT' },
    });
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private async assertAdmin(groupId: string, userId: string) {
    const group = await this.prisma.group.findUnique({ where: { id: groupId } });
    if (!group) throw new NotFoundException('Group not found');
    if (group.adminId !== userId) throw new ForbiddenException('Only group admin can perform this action');
    return group;
  }
}
