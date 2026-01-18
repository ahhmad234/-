FROM node:18-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY prisma ./prisma
RUN npx prisma generate || (echo "Prisma generate failed" && exit 1)

COPY src ./src
COPY scripts ./scripts
RUN chmod +x ./scripts/entrypoint.sh

RUN node -e "require('js-yaml'); console.log('js-yaml ok')"

EXPOSE 4000
CMD ["sh", "./scripts/entrypoint.sh"]
