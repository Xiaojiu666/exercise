FROM node:24-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530

WORKDIR /app
ENV NODE_ENV=production \
    HOST=127.0.0.1 \
    PORT=8787 \
    LEAN45_SYNC_FILE=/data/.lean45-sync.json

COPY account-store.mjs app.js charts.js data.js email-auth.mjs favicon.svg guide-library.js index.html server.mjs starter.js styles.css sync-store.mjs sync.js training-hero.webp workout-board.js workspace.css ./
COPY deploy/container-health.mjs deploy/import-legacy-account.mjs ./deploy/

USER node
CMD ["node", "server.mjs"]
