import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import dayjs from 'dayjs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { CalendarService } from './calendar.service';

@UseGuards(JwtAuthGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendar: CalendarService) {}

  @Get('stats')
  async stats(@CurrentUser() user: JwtUser, @Query('month') month?: string) {
    const m = month || dayjs().format('YYYY-MM');
    return this.calendar.getStats(user.userId, m);
  }

  @Get(':month')
  async month(@CurrentUser() user: JwtUser, @Param('month') month: string) {
    return this.calendar.getMonth(user.userId, month);
  }
}
