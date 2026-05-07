import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { IsEnum, IsOptional, IsString, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { OutfitService } from './outfit.service';
import { RateLimit, RateLimitGuard } from '../../common/redis/rate-limit.guard';

class WeatherDto {
  temp!: number;
  condition!: string;
  @IsOptional() city?: string;
}

class PreferencesDto {
  @IsOptional() stylePreferences?: string[];
  @IsOptional() budget?: 'low' | 'mid' | 'high';
}

class GenerateOutfitDto {
  @IsEnum(['commute', 'date', 'casual', 'sport', 'business', 'other'])
  scene!: any;

  @IsOptional() @IsString() photoUrl?: string;

  @IsOptional() @IsObject() @ValidateNested() @Type(() => WeatherDto)
  weather?: WeatherDto;

  @IsOptional() @IsObject() @ValidateNested() @Type(() => PreferencesDto)
  preferences?: PreferencesDto;
}

class SaveOutfitDto {
  @IsString() outfitId!: string;
  @IsOptional() @IsString() date?: string;
}

@UseGuards(JwtAuthGuard, RateLimitGuard)
@Controller('outfit')
export class OutfitController {
  constructor(private readonly outfit: OutfitService) {}

  @Post('generate')
  @RateLimit({ keyPrefix: 'outfit-gen', limit: 10, windowSec: 60 })
  async generate(@CurrentUser() user: JwtUser, @Body() dto: GenerateOutfitDto) {
    const result = await this.outfit.generate({
      userId: user.userId,
      scene: dto.scene,
      photoUrl: dto.photoUrl,
      weather: dto.weather as any,
      preferences: dto.preferences as any,
    });
    return {
      id: result.id,
      scene: result.scene,
      weather: result.weather,
      bodyAnalysis: result.bodyAnalysis,
      plans: result.plans,
      costMs: result.costMs,
      createdAt: result.createdAt,
    };
  }

  @Get('recent')
  async recent(@CurrentUser() user: JwtUser, @Query('limit') limit?: string) {
    const list = await this.outfit.listRecent(user.userId, Number(limit) || 6);
    return list.map((o) => ({
      id: o.id,
      scene: o.scene,
      cover: o.plans[0]?.imageUrl,
      createdAt: o.createdAt,
    }));
  }

  @Get(':id')
  async detail(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.outfit.findById(id, user.userId);
  }

  @Post('save')
  async save(@CurrentUser() user: JwtUser, @Body() dto: SaveOutfitDto) {
    const o = await this.outfit.saveToCalendar(dto.outfitId, user.userId, dto.date);
    return { id: o.id, savedDate: o.savedDate };
  }

  @Delete('save/:id')
  async deleteSaved(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    await this.outfit.deleteSaved(user.userId, id);
    return { success: true };
  }

  @Post('favorite/:id')
  async favorite(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.outfit.toggleFavorite(user.userId, id);
  }

  @Get('favorite/list')
  async favorites(@CurrentUser() user: JwtUser) {
    const list = await this.outfit.listFavorites(user.userId);
    return list.map((o) => ({
      id: o.id,
      cover: o.plans[0]?.imageUrl,
      scene: o.scene,
      savedDate: o.savedDate,
    }));
  }
}
