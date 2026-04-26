import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Static files - uploads papkasini ochiq qilish
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
  });

  // Global ValidationPipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global Interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // Swagger sozlamasi
  const config = new DocumentBuilder()
    .setTitle('Article API')
    .setDescription(
      'Article loyihasi API hujjatlari - Tag, Auth, Article modullar',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'JWT tokenni kiriting',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Autentifikatsiya va foydalanuvchi boshqaruvi')
    .addTag('Articles', 'Maqolalar CRUD operatsiyalari')
    .addTag('Tags', 'Teglar CRUD operatsiyalari')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const PORT = process.env.PORT ?? 4001;
  await app.listen(PORT);

  console.log(`🚀 Server running on: http://localhost:${PORT}`);
  console.log(`📚 Swagger docs:      http://localhost:${PORT}/api/docs`);
  console.log(`🖼️  Uploads served at: http://localhost:${PORT}/uploads`);
}
void bootstrap();
