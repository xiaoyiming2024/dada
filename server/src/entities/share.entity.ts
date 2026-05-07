import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type ShareType = 'vote' | 'poster' | 'invite';

@Entity('shares')
export class ShareEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ length: 64 })
  userId!: string;

  @Index()
  @Column({ length: 64 })
  outfitId!: string;

  @Column({ length: 16 })
  type!: ShareType;

  @Column({ type: 'json', nullable: true })
  meta?: Record<string, any>;

  @Column({ type: 'int', default: 0 })
  voteCount!: number;

  @Column({ type: 'int', default: 0 })
  viewCount!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
