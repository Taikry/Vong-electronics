import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getEnv } from './config/env.js';
import { attachUser } from './middleware/auth.js';
import { csrfProtection } from './middleware/csrf.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimit.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { brandsRouter } from './modules/brands/brands.routes.js';
import { cartRouter } from './modules/cart/cart.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { contactRouter } from './modules/contact/contact.routes.js';
import { customersRouter } from './modules/customers/customers.routes.js';
import { inventoryRouter } from './modules/inventory/inventory.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';
import { ordersRouter } from './modules/orders/orders.routes.js';
import { paymentsRouter } from './modules/payments/payments.routes.js';
import { productsRouter } from './modules/products/products.routes.js';
import { repairsRouter } from './modules/repairs/repairs.routes.js';
import { reportsRouter } from './modules/reports/reports.routes.js';
import { seoRouter } from './modules/seo/seo.routes.js';
import { settingsRouter } from './modules/settings/settings.routes.js';

export function createApp() {
  const env = getEnv();
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          mediaSrc: ["'self'", 'blob:', 'https:'],
          frameSrc: ["'self'", 'https://www.youtube.com', 'https://www.facebook.com', 'https://web.facebook.com'],
          connectSrc: ["'self'", 'https:']
        }
      }
    })
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || allowedOrigins.includes(origin)) {
          cb(null, true);
          return;
        }
        cb(new Error('Not allowed by CORS'));
      },
      credentials: true
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // Serve verified local uploads with safe headers
  const uploadDir = path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR);
  app.use(
    '/uploads',
    express.static(uploadDir, {
      dotfiles: 'deny',
      index: false,
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    })
  );

  // Dynamic SEO endpoints
  app.use(seoRouter);

  // API health check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        service: 'vong-electronics-api',
        status: 'ok',
        timestamp: new Date().toISOString()
      }
    });
  });

  app.use('/api', generalApiLimiter);
  app.use('/api', csrfProtection);
  app.use('/api', attachUser);

  app.use('/api/auth', authRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/brands', brandsRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/customers', customersRouter);
  app.use('/api/repairs', repairsRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/contact', contactRouter);

  // Serve built React SPA when hosting unified frontend+backend (e.g. Render)
  const webDistCandidates = [
    path.resolve(process.cwd(), 'apps/web/dist'),
    path.resolve(process.cwd(), '../web/dist')
  ];
  const webDistDir = webDistCandidates.find((dir) => fs.existsSync(path.join(dir, 'index.html')));

  if (webDistDir && (env.SERVE_WEB || env.NODE_ENV === 'production')) {
    app.use(express.static(webDistDir, { index: false }));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.join(webDistDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
