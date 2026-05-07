import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type EcommercePlatform = 'taobao' | 'jd' | 'pdd' | 'vip';

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ length: 16 })
  platform!: EcommercePlatform;

  @Column({ length: 128 })
  externalId!: string;

  @Column({ length: 128 })
  title!: string;

  @Column({ length: 256 })
  imageUrl!: string;

  @Column({ length: 256 })
  detailUrl!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  originalPrice?: number;

  @Column({ type: 'int', default: 0 })
  monthlySales!: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 4.5 })
  rating!: number;

  @Column({ type: 'decimal', precision: 4, scale: 3, default: 0.3 })
  returnRate!: number;

  @Column({ type: 'decimal', precision: 4, scale: 2, default: 5 })
  commissionRate!: number;

  @Column({ type: 'json', nullable: true })
  tags?: string[];

  @CreateDateColumn()
  createdAt!: Date;
}
