import { createApp } from './app.js';
import { env } from './config/env.js';
import { db } from './libs/db.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[MiuLearn Backend] Listening on http://localhost:${env.port}`);
  console.log(`[MiuLearn Backend] Swagger UI: http://localhost:${env.port}/api-docs`);
  console.log(`[MiuLearn Backend] DB Driver: ${db.isSupabaseMode() ? 'supabase' : 'memory (standalone dev mode)'}`);
  console.log(`[MiuLearn Backend] AI Service: ${env.aiServiceUrl} (mockFallback=${env.aiMockFallback})`);
});

function gracefulShutdown(signal) {
  console.log(`[MiuLearn Backend] Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
