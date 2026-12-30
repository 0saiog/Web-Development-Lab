# syntax=docker/dockerfile:1

# ---- Build stage: Vite bakes VITE_API_URL into the static bundle at build time ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Public URL of the Lab 10 API. Railway injects service variables, and this
# default keeps local `docker build` pointing at the deployed API.
ARG VITE_API_URL=https://web-development-lab-production-1b74561e.up.railway.app
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# ---- Runtime stage: nginx serves the static files on ${PORT} ----
FROM nginx:1.27-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

ENV PORT=8080
EXPOSE 8080
