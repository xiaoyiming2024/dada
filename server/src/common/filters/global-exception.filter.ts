import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '服务异常，请稍后再试';
    let code = 50000;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resp = exception.getResponse();
      if (typeof resp === 'string') {
        message = resp;
      } else if (resp && typeof resp === 'object') {
        const r = resp as Record<string, any>;
        message = Array.isArray(r.message) ? r.message.join('; ') : r.message || message;
        code = r.code || status * 100;
      }
    } else if (exception instanceof Error) {
      message = exception.message || message;
      this.logger.error(exception.stack);
    }

    res.status(status).json({
      code,
      message,
      data: null,
      trace_id: req.headers['x-trace-id'] || '-',
      timestamp: Date.now(),
    });
  }
}
