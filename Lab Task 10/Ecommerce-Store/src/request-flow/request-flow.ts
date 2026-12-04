import {
  ArgumentsHost,
  CallHandler,
  CanActivate,
  Catch,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { tap } from 'rxjs';

const logger = new Logger('RequestFlow');

export function requestFlowMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID();
  const started = Date.now();
  res.setHeader('X-Request-Id', requestId);
  logger.log(`[${requestId}] Middleware: ${req.method} ${req.path}`);

  res.once('finish', () => {
    logger.log(`[${requestId}] Response: ${res.statusCode} in ${Date.now() - started} ms`);
  });
  next();
}

@Injectable()
export class JsonBodyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const requestId = http.getResponse<Response>().getHeader('X-Request-Id');
    logger.log(`[${requestId}] Guard: checking request content type`);

    const mediaType = req.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (['POST', 'PATCH'].includes(req.method) && mediaType !== 'application/json') {
      throw new UnsupportedMediaTypeException('Send the request body as application/json');
    }
    return true;
  }
}

@Injectable()
export class RequestFlowInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const res = context.switchToHttp().getResponse<Response>();
    const requestId = res.getHeader('X-Request-Id');
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    logger.log(`[${requestId}] Interceptor (inbound): ${handler}`);

    return next.handle().pipe(tap({
      next: () => logger.log(`[${requestId}] Interceptor (outbound): ${handler} returned`),
      error: () => logger.log(`[${requestId}] Interceptor (outbound): ${handler} failed`),
    }));
  }
}

@Catch()
export class RequestFlowExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const requestId = response.getHeader('X-Request-Id');
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    logger.warn(`[${requestId}] Exception filter: HTTP ${status}`);
    super.catch(exception, host);
  }
}
