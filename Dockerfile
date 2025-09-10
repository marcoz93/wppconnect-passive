FROM node:18-alpine

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    git

# Clonar o wppconnect-server
RUN git clone https://github.com/wppconnect-team/wppconnect-server.git .

# Instalar dependências
RUN npm install

# Instalar biblioteca PostgreSQL
RUN npm install pg

# Configurar Puppeteer para usar o Chromium instalado
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Copiar arquivos customizados
COPY config.js /app/src/config.js
COPY src/database.js /app/src/database.js

# Compilar o projeto
RUN npm run build

# Aplicar patch para PostgreSQL
COPY apply-patch.sh /app/apply-patch.sh
RUN chmod +x /app/apply-patch.sh && /app/apply-patch.sh

# Expor a porta (Railway define automaticamente)
EXPOSE 21465

# Comando para iniciar
CMD ["npm", "start"]