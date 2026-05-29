import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryPaymentDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filter by group ID', example: 'uuid-of-group' })
  @IsOptional()
  @IsUUID()
  groupId?: string;
}
