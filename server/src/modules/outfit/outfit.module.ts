import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutfitEntity } from '../../entities/outfit.entity';
import { UserEntity } from '../../entities/user.entity';
import { FavoriteEntity } from '../../entities/favorite.entity';
import { OutfitService } from './outfit.service';
import { OutfitController } from './outfit.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([OutfitEntity, UserEntity, FavoriteEntity]), AuthModule],
  providers: [OutfitService],
  controllers: [OutfitController],
  exports: [OutfitService],
})
export class OutfitModule {}
