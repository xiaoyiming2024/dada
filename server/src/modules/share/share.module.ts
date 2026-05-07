import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShareEntity } from '../../entities/share.entity';
import { OutfitEntity } from '../../entities/outfit.entity';
import { ShareService } from './share.service';
import { ShareController } from './share.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([ShareEntity, OutfitEntity]), AuthModule],
  providers: [ShareService],
  controllers: [ShareController],
})
export class ShareModule {}
