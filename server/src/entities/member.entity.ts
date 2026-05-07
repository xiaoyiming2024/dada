import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type MemberPlan = 'monthly' | 'yearly' | 'premium';
export type MemberStatus = 'active' | 'expired' | 'cancelled';

@Entity('member_subscriptions')
export class MemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ length: 64 })
  userId!: string;

  @Column({ length: 16 })
  plan!: MemberPlan;

  @Column({ length: 16 })
  status!: MemberStatus;

  @Column({ type: 'datetime', nullable: true })
  startedAt?: Date;

  @Column({ type: 'datetime', nullable: true })
  expiresAt?: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
