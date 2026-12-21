import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';
import { AppError, unauthorized, unavailable } from '../core/errors.js';

export interface Member1Actor {
  id: string;
  roles: string[];
}

export interface AuditEvent {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  occurredAt: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface AuditClient {
  record(event: AuditEvent): Promise<void>;
}

export interface Member1Authenticator {
  resolveActor(authorization: string): Promise<Member1Actor>;
}

export interface Member1RequestContext {
  actor: Member1Actor;
}

declare global {
  namespace Express {
    interface Request {
      member1?: Member1RequestContext;
      member1AuthConfigured?: boolean;
    }
  }
}

const isMember1Actor = (value: unknown): value is Member1Actor => {
  if (typeof value !== 'object' || value === null) return false;
  const actor = value as Record<string, unknown>;
  return typeof actor.id === 'string'
    && actor.id.trim().length > 0
    && Array.isArray(actor.roles)
    && actor.roles.length > 0
    && actor.roles.every(role => typeof role === 'string' && role.trim().length > 0);
};
const isSecureEndpoint = (endpoint: string): boolean => {
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:'
      || (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  } catch {
    return false;
  }
};

export const member1Authenticator: Member1Authenticator = {
  async resolveActor(authorization) {
    if (!config.member1AuthUrl || !isSecureEndpoint(config.member1AuthUrl)) {
      throw unavailable('MEMBER1_AUTH_NOT_CONFIGURED', 'Member 1 authentication API is not configured');
    }

    let response: globalThis.Response;
    try {
      response = await fetch(config.member1AuthUrl, {
        headers: { authorization },
        signal: AbortSignal.timeout(config.member1RequestTimeoutMs)
      });
    } catch {
      throw unavailable('MEMBER1_AUTH_UNAVAILABLE', 'Member 1 authentication API is unavailable');
    }

    if (response.status === 401 || response.status === 403) throw unauthorized();
    if (!response.ok) {
      throw unavailable('MEMBER1_AUTH_UNAVAILABLE', 'Member 1 authentication API is unavailable');
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw unavailable('MEMBER1_AUTH_INVALID_RESPONSE', 'Member 1 authentication API returned an invalid response');
    }
    if (typeof payload !== 'object' || payload === null || !isMember1Actor((payload as Record<string, unknown>).actor)) {
      throw unavailable('MEMBER1_AUTH_INVALID_RESPONSE', 'Member 1 authentication API returned an invalid response');
    }
    const actor = (payload as { actor: Member1Actor }).actor;
    return { id: actor.id, roles: [...actor.roles] };
  }
};

export const member1AuthMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const localProfileRole = req.path.match(/^\/api\/v1\/(customer|partner)\/profile(?:\/|$)/)?.[1];
  const useLocalProfileDemo = config.localProfileDemoEnabled
    && !config.member1AuthUrl
    && Boolean(localProfileRole);
  req.member1AuthConfigured = Boolean(
    (config.member1AuthUrl && isSecureEndpoint(config.member1AuthUrl)) || useLocalProfileDemo
  );
  const match = req.header('authorization')?.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    next();
    return;
  }

  if (useLocalProfileDemo) {
    const role = localProfileRole === 'partner' ? 'partner' : 'customer';
    const expectedToken = role === 'partner' ? 'mock-session-token-partner' : 'mock-session-token';
    if (match[1] === expectedToken) {
      req.member1 = {
        actor: { id: role === 'partner' ? 'local-demo-partner' : 'local-demo-customer', roles: [role] }
      };
    }
    next();
    return;
  }

  void member1Authenticator.resolveActor(`Bearer ${match[1]}`)
    .then(actor => {
      req.member1 = { actor };
      next();
    })
    .catch(next);
};

export const auditClient: AuditClient = {
  async record(event) {
    if (!config.member1AuditUrl || !isSecureEndpoint(config.member1AuditUrl)) {
      throw new AppError(503, 'MEMBER1_AUDIT_NOT_CONFIGURED', 'Member 1 audit API is not configured');
    }

    let response: globalThis.Response;
    try {
      response = await fetch(config.member1AuditUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(config.member1AuditToken ? { authorization: `Bearer ${config.member1AuditToken}` } : {})
        },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(config.member1RequestTimeoutMs)
      });
    } catch {
      throw unavailable('MEMBER1_AUDIT_UNAVAILABLE', 'Member 1 audit API is unavailable');
    }
    if (!response.ok) {
      throw unavailable('MEMBER1_AUDIT_UNAVAILABLE', 'Member 1 audit API is unavailable');
    }
  }
};
