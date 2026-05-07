import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import dayjs from 'dayjs';
import { MemberEntity, MemberPlan } from '../../entities/member.entity';

const PRICING: Record<MemberPlan, { amount: number; durationDays: number; label: string }> = {
  monthly: { amount: 9.9, durationDays: 30, label: '月度会员' },
  yearly: { amount: 88, durationDays: 365, label: '年度会员' },
  premium: { amount: 19.9, durationDays: 30, label: '高级月度会员' },
};

@Injectable()
export class MemberService {
  constructor(@InjectRepository(MemberEntity) private readonly members: Repository<MemberEntity>) {}

  async subscribe(userId: string, plan: MemberPlan) {
    const cfg = PRICING[plan];
    let m = await this.members.findOne({ where: { userId } });
    const now = dayjs();
    const baseStart = m && m.expiresAt && dayjs(m.expiresAt).isAfter(now) ? dayjs(m.expiresAt) : now;
    const expiresAt = baseStart.add(cfg.durationDays, 'day').toDate();

    if (!m) {
      m = this.members.create({
        userId,
        plan,
        status: 'active',
        startedAt: now.toDate(),
        expiresAt,
        paidAmount: cfg.amount,
      });
    } else {
      m.plan = plan;
      m.status = 'active';
      m.expiresAt = expiresAt;
      m.paidAmount = Number(m.paidAmount) + cfg.amount;
    }
    await this.members.save(m);
    return {
      plan: m.plan,
      status: m.status,
      expiresAt: m.expiresAt,
      label: cfg.label,
      amount: cfg.amount,
    };
  }

  async getStatus(userId: string) {
    const m = await this.members.findOne({ where: { userId } });
    if (!m) return { plan: null, status: 'inactive', expiresAt: null, isActive: false };
    const isActive = m.status === 'active' && !!m.expiresAt && dayjs(m.expiresAt).isAfter(dayjs());
    return {
      plan: m.plan,
      status: isActive ? 'active' : 'expired',
      expiresAt: m.expiresAt,
      isActive,
    };
  }

  async cancel(userId: string) {
    await this.members.update({ userId }, { status: 'cancelled' });
    return { success: true };
  }
}
