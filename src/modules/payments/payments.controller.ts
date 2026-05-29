import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/utils/api-response.util';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { QueryPaymentDto } from './dto/query-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Record a payment' })
  async create(@CurrentUser() user: User, @Body() dto: CreatePaymentDto) {
    const payment = await this.paymentsService.create(user.id, dto);
    return ApiResponse.ok(payment, 'Payment recorded');
  }

  @Get()
  @ApiOperation({ summary: 'Get payment history' })
  async findAll(@CurrentUser() user: User, @Query() query: QueryPaymentDto) {
    const result = await this.paymentsService.findAll(user.id, query);
    return ApiResponse.paginated(result.data, result.meta);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment detail' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    const payment = await this.paymentsService.findOne(id, user.id);
    return ApiResponse.ok(payment);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update payment status (group admin only)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdatePaymentDto,
  ) {
    const payment = await this.paymentsService.update(id, user.id, dto);
    return ApiResponse.ok(payment, 'Payment updated');
  }

  @Post(':id/proof')
  @ApiOperation({ summary: 'Upload payment proof' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProof(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const payment = await this.paymentsService.uploadProof(id, user.id, file);
    return ApiResponse.ok(payment, 'Proof uploaded');
  }
}
