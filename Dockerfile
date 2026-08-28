FROM node:18-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --production

COPY server.js ./

# Katalog na trwałe dane - podłącz tu wolumen (Railway: "Volume" -> mount path /data)
VOLUME ["/data"]
ENV DB_PATH=/data/data.sqlite

EXPOSE 3000
CMD ["node", "server.js"]
