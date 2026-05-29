import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 'uuid-of-group' })
  @IsString()
  @IsNotEmpty()
  groupId: string;

  @ApiProperty({ example: 500000 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: '2025-01' })
  @IsString()
  @IsNotEmpty()
  period: string;

  @ApiPropertyOptional({ example: 'Pembayaran bulan Januari' })
  @IsOptional()
  @IsString()
  note?: string;
}
