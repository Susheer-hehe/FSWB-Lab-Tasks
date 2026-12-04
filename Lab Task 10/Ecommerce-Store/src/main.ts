import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module';
import {
  JsonBodyGuard,
  RequestFlowExceptionFilter,
  RequestFlowInterceptor,
  requestFlowMiddleware,
} from './request-flow/request-flow';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(requestFlowMiddleware);
  app.enableCors({ exposedHeaders: ['X-Request-Id'] });
  app.setGlobalPrefix('api');
  app.useGlobalGuards(new JsonBodyGuard());
  app.useGlobalInterceptors(new RequestFlowInterceptor());
  app.useGlobalFilters(new RequestFlowExceptionFilter(app.getHttpAdapter()));
  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '127.0.0.1');
  console.log(`Harbor & Pine storefront at http://localhost:${port}`);
}
bootstrap();
