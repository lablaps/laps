FROM node:lts-alpine AS build
WORKDIR /workspace

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# Vazio (default) = same-origin: front e API no mesmo host.
ARG VITE_API_BASE=""
ENV VITE_API_BASE=$VITE_API_BASE

COPY . .

# So a camada estatica interessa; o bundle de servidor nao e usado.
RUN npm run build

# A saida estatica varia entre builds (.output/public ou dist/client).
RUN set -e; \
    if [ -d .output/public ]; then ln -s .output/public /workspace/_static; \
    elif [ -d dist/client ]; then ln -s dist/client /workspace/_static; \
    elif [ -d dist ]; then ln -s dist /workspace/_static; \
    else echo "no build output found"; exit 1; \
    fi; \
    ls -la /workspace/_static/ | head -10; \
    test -f /workspace/_static/index.html

FROM nginx:1.27-alpine AS runtime

RUN rm -rf /etc/nginx/conf.d/*
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /workspace/_static/ /usr/share/nginx/html/

# Porta nao-privilegiada: sem CAP_NET_BIND.
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
    CMD wget --spider --quiet http://127.0.0.1:8080/ || exit 1
