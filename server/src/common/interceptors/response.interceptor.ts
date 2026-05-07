import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  trace_id: string;
  timestamp: number;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    const req = context.switchToHttp().getRequest();
    const traceId = req.headers['x-trace-id'] || this.genId();
    return next.handle().pipe(
      map((data) => ({
        code: 0,
        message: 'ok',
        data: data as T,
        trace_id: traceId,
        timestamp: Date.now(),
      })),
    );
  }

  private genId(): string {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
}
