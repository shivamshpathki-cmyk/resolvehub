FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM python:3.12-slim-bookworm
WORKDIR /app
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home appuser
COPY --from=build /app/dist/client dist/client
COPY backend backend
COPY migrations migrations
COPY alembic.ini .
USER appuser
CMD ["sh","-c","alembic upgrade head && exec uvicorn backend.main:app --host 0.0.0.0 --port 8000"]
