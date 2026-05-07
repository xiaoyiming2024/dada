import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { mkdirSync, existsSync } from 'fs';
import { v4 as uuid } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp']);

@UseGuards(JwtAuthGuard)
@Controller('upload')
export class UploadController {
  constructor(private readonly config: ConfigService) {}

  @Post('photo')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'photos');
          if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          if (!ALLOWED.has(ext)) return cb(new BadRequestException('不支持的图片格式') as any, '');
          cb(null, `${uuid()}${ext}`);
        },
      }),
    }),
  )
  uploadPhoto(@CurrentUser() user: JwtUser, @UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('请上传文件');
    const base = this.config.get<string>('PUBLIC_BASE_URL', 'http://localhost:3000');
    const url = `${base}/static/photos/${file.filename}`;
    return {
      url,
      size: file.size,
      authorizedAt: new Date().toISOString(),
      retention: '30天后自动删除（PRD 合规要求）',
      userId: user.userId,
    };
  }
}
