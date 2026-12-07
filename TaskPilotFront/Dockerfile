# =========================
# Etapa 1: Build
# =========================
FROM node:24-alpine AS build

WORKDIR /app

# Instalar dependencias usando el lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copiar el resto del frontend y compilar
COPY . .

# Los prefijos permiten publicar la SPA bajo /front1/ y su API bajo /front1/api/.
ARG VITE_BASE_PATH=/
ARG VITE_API_BASE_URL=/api/v1
ENV VITE_BASE_PATH=${VITE_BASE_PATH}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build


# =========================
# Etapa 2: Runtime
# =========================
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
