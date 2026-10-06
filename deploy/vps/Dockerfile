FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 VINEXT_TRUSTED_HOSTS=45.32.24.155,sereinyyzz.online
COPY --chown=node:node . /app
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
