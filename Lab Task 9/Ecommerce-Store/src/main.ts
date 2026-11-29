import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  JsonBodyGuard,
  RequestFlowExceptionFilter,
  RequestFlowInterceptor,
  requestFlowMiddleware,
} from './request-flow/request-flow';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(requestFlowMiddleware);
  app.enableCors({ exposedHeaders: ['X-Request-Id'] });
  app.setGlobalPrefix('api');
  app.useGlobalGuards(new JsonBodyGuard());
  app.useGlobalInterceptors(new RequestFlowInterceptor());
  app.useGlobalFilters(new RequestFlowExceptionFilter(app.getHttpAdapter()));

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Harbor & Pine API running at http://localhost:${port}/api`);
}
bootstrap();
