import { Response } from 'express';
import { ApiFieldError } from './errors';

export type SuccessResponse<T> = {
  success: true;
  message?: string;
  data: T;
};

export type ErrorResponse = {
  success: false;
  message: string;
  code: string;
  errors?: ApiFieldError[];
};

export const ok = <T>(res: Response, data: T, message?: string, statusCode = 200) => {
  const body: SuccessResponse<T> = {
    success: true,
    ...(message ? { message } : {}),
    data
  };

  return res.status(statusCode).json(body);
};

export const created = <T>(res: Response, data: T, message?: string) => ok(res, data, message, 201);

export const fail = (
  res: Response,
  message: string,
  code: string,
  statusCode: number,
  errors?: ApiFieldError[]
) => {
  const body: ErrorResponse = {
    success: false,
    message,
    code,
    ...(errors ? { errors } : {})
  };

  return res.status(statusCode).json(body);
};
