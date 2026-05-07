import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { IsArray, IsOptional, IsString, IsUrl, IsInt, Min, Max } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { UserService } from './user.service';

class UpdateProfileDto {
  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() avatar?: string;
  @IsOptional() @IsString() bodyType?: any;
  @IsOptional() @IsInt() @Min(140) @Max(200) height?: number;
  @IsOptional() @IsInt() @Min(30) @Max(150) weight?: number;
  @IsOptional() @IsString() skinTone?: any;
  @IsOptional() @IsArray() stylePreferences?: string[];
}

class BodyAnalysisDto {
  @IsOptional() @IsString() photoUrl?: string;
  @IsOptional() @IsInt() height?: number;
  @IsOptional() @IsInt() weight?: number;
  @IsOptional() @IsString() bodyType?: string;
}

@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserController {
  constructor(private readonly users: UserService) {}

  @Get('profile')
  async profile(@CurrentUser() user: JwtUser) {
    const u = await this.users.findById(user.userId);
    return {
      id: u.id,
      nickname: u.nickname,
      avatar: u.avatar,
      bodyType: u.bodyType,
      height: u.height,
      weight: u.weight,
      skinTone: u.skinTone,
      stylePreferences: u.stylePreferences,
      colorPalette: u.colorPalette,
      photoAuthorized: u.photoAuthorized,
    };
  }

  @Put('profile')
  async updateProfile(@CurrentUser() user: JwtUser, @Body() dto: UpdateProfileDto) {
    const u = await this.users.updateProfile(user.userId, dto as any);
    return { id: u.id, nickname: u.nickname, avatar: u.avatar, bodyType: u.bodyType };
  }

  @Post('body-analysis')
  async bodyAnalysis(@CurrentUser() user: JwtUser, @Body() dto: BodyAnalysisDto) {
    return this.users.analyzeBody(user.userId, dto.photoUrl, {
      height: dto.height,
      weight: dto.weight,
      bodyType: dto.bodyType,
    });
  }
}
