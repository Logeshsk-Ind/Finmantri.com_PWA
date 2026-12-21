import { Router } from 'express';
import type Database from 'better-sqlite3';
import { config } from '../config.js';
import { defineRoute } from '../core/defineRoute.js';
import { routeParam } from '../core/validation.js';
import { resolveTrackingCode } from '../services/leadService.js';

export const createPublicRouter = (db: Database.Database): Router => {
  const router = Router();
  router.get('/p/:code', defineRoute(ctx => {
    const code = routeParam(ctx.req.params.code, 'Tracking code');
    const resolved = resolveTrackingCode(db, code);
    return {
      partnerId: resolved.partnerId,
      code,
      shareUrl: config.publicAppBaseUrl ? `${config.publicAppBaseUrl.replace(/\/$/, '')}/p/${code}` : `/p/${code}`
    };
  }));
  router.get('/api/v1/public/tracking/:code', defineRoute(ctx => resolveTrackingCode(db, routeParam(ctx.req.params.code, 'Tracking code'))));
  return router;
};
