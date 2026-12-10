# Image Render : Node 20 + ffmpeg (stickers, audio, vidéo).
FROM node:20-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# .npmrc DOIT être copié AVANT l'installation : il porte legacy-peer-deps=true,
# sans quoi @mdsockets/baileys (jimp ^0.16) et le jimp ^1.x du bot provoquent
# un ERESOLVE et le build s'arrête.
COPY package.json package-lock.json* .npmrc* ./
RUN npm ci --omit=dev --no-audit --no-fund || npm install --omit=dev --no-audit --no-fund

COPY . .

ENV NODE_ENV=production
ENV PORT=10000
# Purge de session à chaque démarrage : le bot redemande un code et repart
# sur la version déployée. Mettre PURGE_SESSION_ON_BOOT=0 pour conserver.
ENV PURGE_SESSION_ON_BOOT=1
EXPOSE 10000

CMD ["node", "server.js"]
