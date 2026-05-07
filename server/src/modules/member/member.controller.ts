import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { IsEnum } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { MemberService } from './member.service';
import { MemberPlan } from '../../entities/member.entity';

class SubscribeDto {
  @IsEnum(['monthly', 'yearly', 'premium'])
  plan!: MemberPlan;
}

@UseGuards(JwtAuthGuard)
@Controller('member')
export class MemberController {
  constructor(private readonly member: MemberService) {}

  @Post('subscribe')
  async subscribe(@CurrentUser() user: JwtUser, @Body() dto: SubscribeDto) {
    return this.member.subscribe(user.userId, dto.plan);
  }

  @Get('status')
  async status(@CurrentUser() user: JwtUser) {
    return this.member.getStatus(user.userId);
  }

  @Post('cancel')
  async cancel(@CurrentUser() user: JwtUser) {
    return this.member.cancel(user.userId);
  }
}
