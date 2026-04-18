# ============================================================
# Stage 1: Build — Install dependencies and compile React app
# ============================================================
FROM node:22-alpine AS build

WORKDIR /app

# Copy dependency descriptors for layer caching
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source and build
COPY . .
ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# ============================================================
# Stage 2: Runtime — Serve static files with Nginx
# ============================================================
FROM nginx:1.25-alpine AS runtime

# Copy built static files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]