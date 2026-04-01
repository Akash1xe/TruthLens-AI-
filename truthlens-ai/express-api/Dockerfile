FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* tsconfig.json ./
RUN npm install

COPY src ./src
COPY .env.example ./.env.example

RUN npm run build

EXPOSE 3000

CMD ["node", "dist/app.js"]
