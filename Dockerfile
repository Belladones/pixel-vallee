FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY api.js config.js front.js schema.js start.js store.js app.js client.js index.html style.css ./
USER node
ENV NODE_ENV=production
