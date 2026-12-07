
FROM node:22-slim

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --omit=dev

COPY --chown=node:node . .

USER node

EXPOSE 3060

CMD ["node", "app.js"]
