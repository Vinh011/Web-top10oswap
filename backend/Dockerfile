FROM node:20-alpine

WORKDIR /app

# NOTE: this intentionally installs old/vulnerable packages (lodash@4.17.4,
# node-serialize@0.0.4) for the A06/A08 labs. `npm install` (not `npm ci`) is
# used on purpose so `npm audit` has something real to find — see README.
COPY package.json ./
RUN npm install --no-audit --no-fund

COPY . .

RUN mkdir -p /app/flags /app/public

EXPOSE 5000
CMD ["node", "src/index.js"]
