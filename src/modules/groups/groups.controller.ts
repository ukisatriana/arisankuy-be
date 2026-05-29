import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/utils/api-response.util';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { GroupsService } from './groups.service';

@ApiTags('Groups')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new group' })
  async create(@CurrentUser() user: User, @Body() dto: CreateGroupDto) {
    const group = await this.groupsService.create(user.id, dto);
    return ApiResponse.ok(group, 'Group created');
  }

  @Get()
  @ApiOperation({ summary: 'List all active groups' })
  async findAll(@Query() pagination: PaginationDto) {
    const result = await this.groupsService.findAll(pagination);
    return ApiResponse.paginated(result.data, result.meta);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get group by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const group = await this.groupsService.findOne(id);
    return ApiResponse.ok(group);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update group (admin only)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateGroupDto,
  ) {
    const group = await this.groupsService.update(id, user.id, dto);
    return ApiResponse.ok(group, 'Group updated');
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate group (admin only)' })
  async remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    await this.groupsService.remove(id, user.id);
    return ApiResponse.ok(null, 'Group deactivated');
  }

  // ─── Members ─────────────────────────────────────────────────────────────

  @Get(':id/members')
  @ApiOperation({ summary: 'List group members' })
  async getMembers(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() pagination: PaginationDto,
  ) {
    const result = await this.groupsService.getMembers(id, pagination);
    return ApiResponse.paginated(result.data, result.meta);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Join group' })
  async join(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    const member = await this.groupsService.joinGroup(id, user.id);
    return ApiResponse.ok(member, 'Join request submitted');
  }

  @Delete(':id/members/:memberId')
  @ApiOperation({ summary: 'Remove member from group (admin only)' })
  async removeMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @CurrentUser() user: User,
  ) {
    await this.groupsService.removeMember(id, memberId, user.id);
    return ApiResponse.ok(null, 'Member removed');
  }
}
