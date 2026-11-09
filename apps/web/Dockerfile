FROM node:24.21.0-alpine AS build

WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate
COPY apps/web/package.json apps/web/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY apps/web ./
RUN pnpm build

FROM nginx:1.29-alpine
ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION
COPY apps/web/nginx.conf /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER=^SOLUTIONBENCH_API_TOKEN$
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
