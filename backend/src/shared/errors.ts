export type ApiFieldError = {
  field: string;
  message: string;
};

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly errors?: ApiFieldError[];

  constructor(message: string, code: string, statusCode = 400, errors?: ApiFieldError[]) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}
