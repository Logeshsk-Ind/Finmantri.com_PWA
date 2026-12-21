import express, { type Express } from 'express';
import type Database from 'better-sqlite3';
import { member1AuthMiddleware } from './integrations/member1.js';
import { errorMiddleware } from './core/errorMiddleware.js';
import { createCalculatorRouter } from './routes/calculatorRoutes.js';
import { createCustomerRouter } from './routes/customerRoutes.js';
import { createCustomerProfileRouter } from './routes/customerProfileRoutes.js';
import { createLeadAdminRouter, createLeadRouter } from './routes/leadRoutes.js';
import { createPartnerRouter } from './routes/partnerRoutes.js';
import { createPartnerProfileRouter } from './routes/partnerProfileRoutes.js';
import { createProductRouter, createContentAdminRouter } from './routes/productRoutes.js';
import { createPublicRouter } from './routes/publicRoutes.js';
import { createTrainingRouter } from './routes/trainingRoutes.js';
import { createWalletRouter } from './routes/walletRoutes.js';

export const createApp = (
  db: Database.Database,
  options: { profileImageDirectory?: string } = {}
): Express => {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.get('/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use(member1AuthMiddleware);
  app.use(createPublicRouter(db));
  app.use('/api/v1', createLeadRouter(db));
  app.use('/api/v1/partner', createPartnerRouter(db));
  app.use('/api/v1/partner', createPartnerProfileRouter(db, options.profileImageDirectory));
  app.use('/api/v1/admin', createLeadAdminRouter(db));
  app.use('/api/v1/admin', createContentAdminRouter(db));
  app.use('/api/v1', createCustomerRouter(db));
  app.use('/api/v1/customer', createCustomerProfileRouter(db, options.profileImageDirectory));
  app.use('/api/v1', createWalletRouter(db));
  app.use('/api/v1/products', createProductRouter(db));
  app.use('/api/v1/training', createTrainingRouter(db));
  app.use('/api/v1/calculators', createCalculatorRouter());
  app.use(errorMiddleware);
  return app;
};
