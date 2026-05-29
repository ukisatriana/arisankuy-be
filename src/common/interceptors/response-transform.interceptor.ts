import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<T, unknown> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<unknown> {
    return next.handle().pipe(
      map((data) => {
        // If the handler already returned an ApiResponse-shaped object, pass through
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }
        return { success: true, message: 'Success', data };
      }),
    );
  }
}
