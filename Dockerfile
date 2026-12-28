FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=secret,id=npm_ca \
    if [ -f /run/secrets/npm_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca; fi && \
    npm ci --omit=dev --ignore-scripts --no-audit
COPY --chown=node:node api.js front.js start.js ./
COPY --chown=node:node src ./src
USER node
ENV NODE_ENV=production
