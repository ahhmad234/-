#!/bin/sh
set -e

if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ]; then
  echo "node_modules missing -> installing deps"
  if [ -f package-lock.json ]; then npm ci; else npm install; fi
fi

echo "Waiting for postgres on postgres:5432..."
while :; do
  node -e "const net=require('net');const socket=net.connect({host:'postgres',port:5432});socket.on('connect',()=>{socket.end();process.exit(0);});socket.on('error',()=>process.exit(1));" \
    && break
  sleep 2
done

echo "Database is ready"

npx prisma migrate deploy
node prisma/seed.js || true

if npm run | grep -q " dev"; then
  npm run dev
else
  npm run start
fi