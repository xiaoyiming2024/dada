import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { createConnection } from 'mysql2/promise';

import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { OutfitModule } from './modules/outfit/outfit.module';
import { CalendarModule } from './modules/calendar/calendar.module';
import { ProductModule } from './modules/product/product.module';
import { ShareModule } from './modules/share/share.module';
import { MemberModule } from './modules/member/member.module';
import { UploadModule } from './modules/upload/upload.module';

import { AiModule } from './ai/ai.module';
import { EcommerceModule } from './ecommerce/ecommerce.module';
import { RedisModule } from './common/redis/redis.module';

import { entities } from './entities';
import { SeedService } from './common/seed/seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '.env.example'] }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/static',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const host = config.get<string>('DB_HOST', '127.0.0.1');
        const port = Number(config.get<string>('DB_PORT', '3306'));
        const user = config.get<string>('DB_USER', 'root');
        const password = config.get<string>('DB_PASSWORD', '');
        const database = config.get<string>('DB_NAME', 'dada');
        try {
          const conn = await createConnection({ host, port, user, password });
          await conn.query(
            `CREATE DATABASE IF NOT EXISTS \`${database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
          );
          await conn.end();
          Logger.log(`已确保数据库 ${database} 存在`, 'AppModule');
        } catch (err: any) {
          Logger.warn(`数据库自动建库失败，需要手动创建：${err.message}`, 'AppModule');
        }
        return {
          type: 'mysql' as const,
          host,
          port,
          username: user,
          password,
          database,
          entities,
          synchronize: config.get<string>('DB_SYNC', 'true') === 'true',
          timezone: '+08:00',
          charset: 'utf8mb4',
        };
      },
    }),
    TypeOrmModule.forFeature(entities),
    RedisModule,
    AiModule,
    EcommerceModule,
    AuthModule,
    UserModule,
    OutfitModule,
    CalendarModule,
    ProductModule,
    ShareModule,
    MemberModule,
    UploadModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
