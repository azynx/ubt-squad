FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production
ENV PORT=8080
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# public/ is served at runtime (it is not copied into dist) and holds the static course release.
COPY --from=build /app/public ./public
COPY --from=build /app/server/data/officialBooksRegistry.json ./server/data/officialBooksRegistry.json
EXPOSE 8080
CMD ["node", "dist/server.cjs"]
