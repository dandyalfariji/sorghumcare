# ============================================================
# BIMA AI Frontend - Dockerfile for Dockploy (Vite Preview)
# ============================================================

FROM node:20-alpine

WORKDIR /app

# Increase npm network timeout for slow server connections
RUN npm config set fetch-timeout 600000 && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 120000 && \
    npm config set fetch-retries 5

# Install dependencies first (cache-friendly layer)
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source code
COPY . .

# Build the Vite application
RUN npm run build

# Expose the Node server port used by Kroombox.
EXPOSE 4173

# server.mjs serves dist/ and keeps the AI proxy/key server-side.
CMD ["npm", "start"]
