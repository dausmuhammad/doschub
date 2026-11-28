FROM node:24.19.0-bookworm-slim@sha256:a9f5f7c91a432850b2a8a7797adf5eadb6c733ceed61167806cee7ea7fbc29df AS dependencies
WORKDIR /app
RUN npm install --global npm@12.2.2
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-fund

FROM dependencies AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
RUN node --input-type=module -e "import a from 'argon2'; const h = await a.hash('synthetic-linux-probe', {type:a.argon2id}); if (!await a.verify(h, 'synthetic-linux-probe')) process.exit(1)"

FROM dependencies AS production-dependencies
RUN npm prune --omit=dev --ignore-scripts --no-fund

FROM dependencies AS test
COPY --chown=node:node . .
RUN chown node:node /app
USER node
CMD ["npm", "run", "test:coverage"]

FROM node:24.19.0-bookworm-slim@sha256:a9f5f7c91a432850b2a8a7797adf5eadb6c733ceed61167806cee7ea7fbc29df AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/migrations ./migrations
COPY --from=build --chown=node:node /app/scripts ./scripts
COPY --from=build --chown=node:node /app/src/lib ./src/lib
COPY --from=build --chown=node:node /app/src/modules ./src/modules
USER node
EXPOSE 3000
CMD ["node", "server.js"]
