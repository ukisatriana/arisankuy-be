import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { MinioService } from '../storage/minio.service';

const USER_SELECT = {
  id: true,
  name: true,
  phone: true,
  email: true,
  avatarUrl: true,
  role: true,
  status: true,
  reputationScore: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minioService: MinioService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_SELECT,
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: USER_SELECT,
    });
  }

  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const url = await this.minioService.uploadFile(
      `avatars/${userId}-${Date.now()}.${file.originalname.split('.').pop()}`,
      file.buffer,
      file.mimetype,
    );

    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: url },
      select: USER_SELECT,
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_SELECT,
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
