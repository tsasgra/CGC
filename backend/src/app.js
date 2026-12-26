import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { db } from './libs/db.js';
import apiRoutes from './routes/index.js';
import { globalErrorHandler, notFoundHandler } from './utils/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerPath = path.join(__dirname, 'swagger.json');
const swaggerSpec = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} không nằm trong danh sách CORS được phép`));
      },
      credentials: true
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Root & Render Healthcheck
  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'miulearn-backend',
      dbDriver: db.isSupabaseMode() ? 'supabase' : 'memory',
      timestamp: new Date().toISOString()
    });
  });

  // Swagger API Docs for Role 2, Role 3, Role 4 (uses CDN assets on Vercel where express.static is ignored)
  app.get('/api-docs.json', (_req, res) => {
    res.status(200).json(swaggerSpec);
  });
  const swaggerOptions = process.env.VERCEL
    ? {
        customSiteTitle: 'MiuLearn API Docs',
        customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
        customJs: [
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js'
        ]
      }
    : { customSiteTitle: 'MiuLearn API Docs' };
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

  // Serve local memory-mode uploaded files (avatars/docs) during standalone local development
  app.get('/storage/:bucket/*', (req, res, next) => {
    if (db.isSupabaseMode()) return next();
    const bucket = req.params.bucket;
    const storagePath = req.params[0];
    const obj = db.getMemoryStorageObject(bucket, storagePath);
    if (!obj) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Không tìm thấy tệp lưu trữ' });
    }
    res.setHeader('Content-Type', obj.contentType || 'application/octet-stream');
    return res.send(obj.buffer);
  });

  // Main REST API (58 endpoints)
  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
