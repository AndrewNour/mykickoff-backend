import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction): void {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error('[Error]', err);
  }
  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
}
