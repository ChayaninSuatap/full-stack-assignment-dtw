# Build: compile TypeScript, then keep only production dependencies
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Runtime: compiled app + production node_modules only
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3001
# Migrate, seed demo data (skips what exists), then start the API
CMD ["sh", "-c", "node_modules/.bin/typeorm -d dist/database/data-source.js migration:run && node dist/database/seed.js && node dist/main.js"]
