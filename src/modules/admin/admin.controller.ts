import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ApiResponse } from '../../common/utils/api-response.util';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: 'List all users (admin only)' })
  async getUsers(@Query() pagination: PaginationDto) {
    const result = await this.adminService.getUsers(pagination);
    return ApiResponse.paginated(result.data, result.meta);
  }

  @Get('groups')
  @ApiOperation({ summary: 'List all groups (admin only)' })
  async getGroups(@Query() pagination: PaginationDto) {
    const result = await this.adminService.getGroups(pagination);
    return ApiResponse.paginated(result.data, result.meta);
  }

  @Patch('users/:id/ban')
  @ApiOperation({ summary: 'Ban a user (admin only)' })
  async banUser(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.adminService.banUser(id);
    return ApiResponse.ok(user, 'User banned');
  }

  @Patch('users/:id/unban')
  @ApiOperation({ summary: 'Unban a user (admin only)' })
  async unbanUser(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.adminService.unbanUser(id);
    return ApiResponse.ok(user, 'User unbanned');
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get platform statistics (admin only)' })
  async getStats() {
    const stats = await this.adminService.getStats();
    return ApiResponse.ok(stats);
  }
}
