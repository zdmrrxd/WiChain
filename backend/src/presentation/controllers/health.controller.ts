import { Request, Response } from 'express';
import { ok } from '../../shared/http';

export const getHealth = (_req: Request, res: Response) => {
  return ok(res, {
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
};
