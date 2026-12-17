import 'dotenv/config';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './common/logging/winston.config';
import { requestIdMiddleware } from './common/logging/request-id.middleware';
import { TRUSTED_PROXIES } from './common/configs/trusted-proxies';
import { validationPipeOptions } from './common/validation/validation-messages';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });
  app.getHttpAdapter().getInstance().set('trust proxy', TRUSTED_PROXIES);
  app.use(requestIdMiddleware);

  // Without this, SIGTERM (docker stop, a redeploy) kills the process outright:
  // in-flight BullMQ jobs are cut off mid-Gemini-call and Prisma/Redis sockets are
  // dropped. Nest's shutdown hooks let @nestjs/bullmq close its workers and Prisma
  // disconnect cleanly first.
  app.enableShutdownHooks();

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.useGlobalPipes(new ValidationPipe(validationPipeOptions));
  app.use(cookieParser());
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          'script-src': ["'self'", "'unsafe-inline'"],
          'style-src': ["'self'", "'unsafe-inline'", 'https:'],
          'img-src': ["'self'", 'data:', 'https:'],
        },
      },
    }),
  );

  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.CLIENT_URL
        : 'http://localhost:3000',
    credentials: true,
  });
  const port = process.env.SERVER_PORT || 5000;

  const config = new DocumentBuilder()
    .setTitle('AI Recruitment Platform (ATS) API')
    .setDescription('Tài liệu API cho hệ thống tuyển dụng và Mock Interview')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  // The docs expose the entire API surface unauthenticated — dev/staging only.
  if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
  }

  await app.listen(port);
  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
  );
}

bootstrap();
