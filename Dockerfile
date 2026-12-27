FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN cd frontend && npm ci --ignore-scripts --no-audit --no-fund
COPY frontend/ ./frontend/
COPY docs/assets/validation-metrics.csv ./docs/assets/
RUN cd frontend && npm run build

FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt && python -m pip check \
    && groupadd --gid 10001 replay && useradd --uid 10001 --gid replay --no-create-home replay
COPY backend/ ./backend/
COPY --from=frontend /app/frontend/dist/ ./frontend/dist/
USER 10001:10001
EXPOSE 10000
CMD ["sh", "-c", "exec uvicorn backend.public:create_app --factory --host 0.0.0.0 --port \"${PORT:-10000}\" --no-server-header --limit-concurrency 32 --timeout-keep-alive 5"]
