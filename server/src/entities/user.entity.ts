import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type BodyType = '梨形' | '苹果形' | '沙漏形' | 'H形' | '倒三角';
export type SkinTone = '冷色' | '暖色' | '中性';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ length: 64 })
  openid!: string;

  @Column({ length: 64, nullable: true })
  unionid?: string;

  @Column({ length: 32 })
  nickname!: string;

  @Column({ length: 256, nullable: true })
  avatar?: string;

  @Column({ length: 8, nullable: true })
  bodyType?: BodyType;

  @Column({ type: 'int', nullable: true })
  height?: number;

  @Column({ type: 'int', nullable: true })
  weight?: number;

  @Column({ length: 8, nullable: true })
  skinTone?: SkinTone;

  @Column({ type: 'json', nullable: true })
  stylePreferences?: string[];

  @Column({ type: 'json', nullable: true })
  colorPalette?: { best?: string[]; avoid?: string[] };

  @Column({ default: false })
  photoAuthorized!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
