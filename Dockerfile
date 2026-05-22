FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV GUESTBOOK_API_HOST=0.0.0.0
ENV GUESTBOOK_API_PORT=8080
ENV GUESTBOOK_BASE_PATH=/casamento/

COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server

EXPOSE 8080

CMD ["node", "server/guestbook-api.mjs"]
