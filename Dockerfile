# Google Cloud Run Dockerfile — Ultra-light zero-dependency Node.js static server
FROM node:22-alpine

WORKDIR /app

# Copy project files needed for build & runtime
COPY package.json server.mjs ./
COPY src ./src
COPY scripts ./scripts

# Build static pages into /app/dist and run automated accessibility/SEO verification
RUN npm run build && npm run verify && chown -R node:node /app

ENV NODE_ENV=production
ENV PORT=8080

USER node
EXPOSE 8080

CMD ["node", "server.mjs"]
