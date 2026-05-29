import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GroupFrequency, GroupType } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateGroupDto {
  @ApiProperty({ example: 'Arisan RT 01' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ example: 'Arisan bulanan warga RT 01' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ enum: GroupType, default: GroupType.ARISAN_UANG })
  @IsEnum(GroupType)
  type: GroupType;

  @ApiProperty({ enum: GroupFrequency, default: GroupFrequency.MONTHLY })
  @IsEnum(GroupFrequency)
  frequency: GroupFrequency;

  @ApiProperty({ example: 500000 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(2)
  maxMembers: number;
}
