import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleModule } from './modules/article/article.module';
import { AuthModule } from './modules/auth/auth.module';
import { TagModule } from './modules/tag/tag.module';
import { Article } from './modules/article/entities/article.entity';
import { User } from './modules/auth/entities/auth.entity';
import { Tag } from './modules/tag/entities/tag.entity';

@Module({
  imports: [
    // Config module - .env faylni yuklash
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeORM - PostgreSQL ulanish
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USER', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_NAME', 'article_db'),
        entities: [User, Article, Tag],
        synchronize: true, // Development uchun true, production da false
        logging: false,
      }),
    }),

    AuthModule,
    ArticleModule,
    TagModule,
  ],
})
export class AppModule {}
