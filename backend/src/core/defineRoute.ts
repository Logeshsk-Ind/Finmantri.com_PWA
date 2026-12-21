import type { Request, RequestHandler, Response } from 'express';
import type { RequestContext } from './context.js';
import { createRequestContext } from './context.js';
import { auditClient } from '../integrations/member1.js';

export interface RouteContext extends RequestContext {
  req: Request;
  res: Response;
}

type RouteHandler = (ctx: RouteContext) => unknown | Promise<unknown>;

export const defineRoute = (handler: RouteHandler): RequestHandler => async (req, res, next) => {
  try {
    const ctx: RouteContext = { ...createRequestContext(req, auditClient), req, res };
    const result = await handler(ctx);
    if (!res.headersSent) res.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
};
