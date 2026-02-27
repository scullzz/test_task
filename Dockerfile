FROM node:20-alpine
WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run prisma:generate
RUN npm run build

EXPOSE 5001
CMD ["sh", "-c", "npx prisma db push && node dist/src/main.js"]
