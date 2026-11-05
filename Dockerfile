FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# public/ is served at runtime (it is not copied into dist) and holds the static course release.
COPY --from=build /app/public ./public
EXPOSE 8080
CMD ["node", "dist/server.cjs"]
