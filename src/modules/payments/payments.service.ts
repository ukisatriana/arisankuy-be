import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { QueryPaymentDto } from './dto/query-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { MinioService } from '../storage/minio.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minioService: MinioService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(userId: string, dto: CreatePaymentDto) {
    const payment = await this.prisma.payment.create({
      data: {
        groupId: dto.groupId,
        userId,
        amount: dto.amount,
        period: dto.period,
        note: dto.note,
      },
    });

    this.eventEmitter.emit('payment.created', { payment });
    return payment;
  }

  async findAll(userId: string, query: QueryPaymentDto) {
    const { page, limit, groupId } = query;
    const skip = (page - 1) * limit;

    const where = groupId ? { userId, groupId } : { userId };

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        include: { group: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string, userId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        group: { select: { id: true, name: true, adminId: true } },
        user: { select: { id: true, name: true } },
      },
    });

    if (!payment) throw new NotFoundException('Payment not found');

    const isOwner = payment.userId === userId;
    const isAdmin = payment.group.adminId === userId;

    if (!isOwner && !isAdmin) throw new ForbiddenException('Access denied');

    return payment;
  }

  async update(id: string, userId: string, dto: UpdatePaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { group: { select: { adminId: true } } },
    });

    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.group.adminId !== userId) {
      throw new ForbiddenException('Only group admin can update payment status');
    }

    const data: { status?: PaymentStatus; paidAt?: Date } = { ...dto };
    if (dto.status === PaymentStatus.PAID) {
      data.paidAt = new Date();
    }

    const updated = await this.prisma.payment.update({ where: { id }, data });
    this.eventEmitter.emit('payment.updated', { payment: updated });
    return updated;
  }

  async uploadProof(id: string, userId: string, file: Express.Multer.File) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.userId !== userId) throw new ForbiddenException('Access denied');

    const proofUrl = await this.minioService.uploadFile(
      `payments/${id}-proof.${file.originalname.split('.').pop()}`,
      file.buffer,
      file.mimetype,
    );

    return this.prisma.payment.update({
      where: { id },
      data: { proofUrl, status: PaymentStatus.PAID, paidAt: new Date() },
    });
  }
}
