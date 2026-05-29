import { Module } from '@nestjs/common';
import { LotteriesController } from './lotteries.controller';
import { LotteriesService } from './lotteries.service';

@Module({
  controllers: [LotteriesController],
  providers: [LotteriesService],
})
export class LotteriesModule {}
