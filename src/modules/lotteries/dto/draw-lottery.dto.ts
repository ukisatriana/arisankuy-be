import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DrawLotteryDto {
  @ApiProperty({ example: 'uuid-of-group' })
  @IsString()
  @IsNotEmpty()
  groupId: string;

  @ApiProperty({ example: '2025-01' })
  @IsString()
  @IsNotEmpty()
  period: string;
}
