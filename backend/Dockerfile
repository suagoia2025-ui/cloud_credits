# Stage 1: builder (production)
FROM python:3.12-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Stage 1b: builder with dev/test deps (local only)
FROM python:3.12-slim AS builder-dev
WORKDIR /app
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements.txt -r requirements-dev.txt

# Shared runtime files
FROM python:3.12-slim AS runtime-base
WORKDIR /app
COPY ./app ./app
COPY ./scripts ./scripts
ENV PYTHONPATH=/app
RUN chmod +x scripts/*.sh

# Stage 2: production (Railway — migrate only, no seed)
FROM runtime-base AS production
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD python -c "import os,urllib.request; urllib.request.urlopen(f'http://localhost:{os.environ.get(\"PORT\",\"8000\")}/health')"
CMD ["sh", "scripts/run_prod.sh"]

# Stage 3: development (Docker Compose — migrate + seed)
FROM runtime-base AS development
COPY --from=builder-dev /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder-dev /usr/local/bin /usr/local/bin
COPY ./tests ./tests
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"
CMD ["sh", "scripts/run_dev.sh"]
