export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export class ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  meta?: PaginationMeta;

  constructor(partial: Partial<ApiResponse<T>>) {
    Object.assign(this, partial);
  }

  static ok<T>(data: T, message = 'Success'): ApiResponse<T> {
    return new ApiResponse({ success: true, message, data });
  }

  static paginated<T>(
    data: T,
    meta: PaginationMeta,
    message = 'Success',
  ): ApiResponse<T> {
    return new ApiResponse({ success: true, message, data, meta });
  }

  static fail(message: string, errors?: string[]): ApiResponse<null> {
    return new ApiResponse({ success: false, message, errors });
  }
}
