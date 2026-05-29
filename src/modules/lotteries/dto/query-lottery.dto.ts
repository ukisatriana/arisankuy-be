import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryLotteryHistoryDto extends PaginationDto {
  @ApiProperty({ example: 'uuid-of-group' })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  groupId: string;
}
