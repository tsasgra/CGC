FROM node:22-alpine AS base

WORKDIR /app

# Copy backend manifest & install production dependencies
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm ci --omit=dev

# Copy backend source & supabase seed data (used for fallback/seed commands)
WORKDIR /app
COPY backend ./backend
COPY supabase/seed ./supabase/seed

WORKDIR /app/backend
ENV NODE_ENV=production
ENV PORT=5001

EXPOSE 5001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/health || exit 1

CMD ["node", "src/server.js"]
