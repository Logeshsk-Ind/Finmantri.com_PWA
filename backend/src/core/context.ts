import type { Request } from 'express';
import { forbidden, unauthorized, unavailable } from './errors.js';
import type { AuditClient, Member1Actor } from '../integrations/member1.js';

export interface RequestContext {
  actor: Member1Actor | null;
  audit: AuditClient;
  authConfigured?: boolean;
}

export const createRequestContext = (req: Request, audit: AuditClient): RequestContext => ({
  actor: req.member1?.actor ?? null,
  audit,
  ...(req.member1AuthConfigured === undefined ? {} : { authConfigured: req.member1AuthConfigured })
});

export const requireActor = (ctx: RequestContext): Member1Actor => {
  if (!ctx.actor) {
    if (ctx.authConfigured === false) {
      throw unavailable('MEMBER1_AUTH_NOT_CONFIGURED', 'Member 1 authentication API is not configured');
    }
    throw unauthorized();
  }
  return ctx.actor;
};

export const requireRole = (ctx: RequestContext, role: string): Member1Actor => {
  const actor = requireActor(ctx);
  if (!actor.roles.includes(role)) throw forbidden();
  return actor;
};
