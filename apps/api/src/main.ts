import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadEnv } from './shared/config/env';
import { GlobalHttpExceptionFilter } from './shared/errors/http-exception.filter';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  });

  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  await app.listen(env.PORT);
}

void bootstrap();
