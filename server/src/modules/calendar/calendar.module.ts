import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutfitEntity } from '../../entities/outfit.entity';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([OutfitEntity]), AuthModule],
  providers: [CalendarService],
  controllers: [CalendarController],
})
export class CalendarModule {}
