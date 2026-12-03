# Image 1: web service (Node.js + Express)
FROM node:20-alpine

WORKDIR /app

# Install dependency dulu supaya layer ini di-cache
COPY package.json ./
RUN npm install --omit=dev

# Salin source code aplikasi
COPY src ./src

ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]
