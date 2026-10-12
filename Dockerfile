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
# Static release API uses the same built artifact as the client.
COPY --from=build /app/dist/course-content ./public/course-content
EXPOSE 8080
CMD ["node", "dist/server.cjs"]
