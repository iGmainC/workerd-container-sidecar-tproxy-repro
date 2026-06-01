FROM docker.io/node:22-slim

WORKDIR /app
COPY container-server.mjs /app/container-server.mjs

EXPOSE 8080
CMD ["node", "/app/container-server.mjs"]
