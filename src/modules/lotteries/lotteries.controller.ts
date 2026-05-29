import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/utils/api-response.util';
import { DrawLotteryDto } from './dto/draw-lottery.dto';
import { QueryLotteryHistoryDto } from './dto/query-lottery.dto';
import { LotteriesService } from './lotteries.service';

@ApiTags('Lotteries')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('lotteries')
export class LotteriesController {
  constructor(private readonly lotteriesService: LotteriesService) {}

  @Post('draw')
  @ApiOperation({ summary: 'Draw a lottery winner (group admin only)' })
  async draw(@CurrentUser() user: User, @Body() dto: DrawLotteryDto) {
    const lottery = await this.lotteriesService.draw(user.id, dto);
    return ApiResponse.ok(lottery, 'Lottery drawn successfully');
  }

  @Get('history')
  @ApiOperation({ summary: 'Get lottery history for a group' })
  async history(@Query() query: QueryLotteryHistoryDto) {
    const result = await this.lotteriesService.getHistory(query.groupId, query);
    return ApiResponse.paginated(result.data, result.meta);
  }
}
