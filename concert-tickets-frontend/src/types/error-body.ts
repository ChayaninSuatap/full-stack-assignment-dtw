/** Every backend error has this shape (NestJS default exception filter; no `error` on 500). */
export interface ErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}
