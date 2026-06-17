# Single deployable image: nginx serves the built React app and reverse-proxies /api to a
# FastAPI process running in the same container (managed via supervisord). Exposes one port
# (80), which is what single-container platforms like Azure Container Apps, AWS App Runner,
# or Cloud Run expect.
#
# Requires data/tiles/lau_results.pmtiles to exist in the build context — generate it first
# with `npm run tiles` (see scripts/build-tiles.sh).

FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
COPY data/tiles/lau_results.pmtiles public/tiles/lau_results.pmtiles
RUN npm run build

FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx \
    supervisor \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/nginx/sites-enabled/default

WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app

COPY --from=frontend-build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

EXPOSE 80
HEALTHCHECK CMD curl -f http://localhost/api/health || exit 1

CMD ["supervisord", "-n", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
