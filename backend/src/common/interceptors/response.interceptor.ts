import { SSE_METADATA } from '@nestjs/common/constants';
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (Reflect.getMetadata(SSE_METADATA, context.getHandler()))
      return next.handle();
    return next.handle().pipe(
      map((data) => {
        if (data && data.status === 'success') return data;
        return {
          status: 'success',
          message: 'Opération réussie',
          data: data,
          signature: 'ITDCMADA',
        };
      }),
    );
  }
}
