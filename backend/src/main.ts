import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation for all incoming requests (DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Allow the frontend (and other origins in dev) to call the API
  app.enableCors({ origin: true });

  // Map Prisma errors (e.g. unique constraint) to proper HTTP responses
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Prefix all routes with /api
  app.setGlobalPrefix('api');

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  await app.listen(port);
  Logger.log(`🚀 Server running on http://localhost:${port}/api`, 'Bootstrap');
}

bootstrap();
