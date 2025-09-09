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

# Configurar Puppeteer para usar o Chromium instalado
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Copiar arquivo de configuração customizado
COPY config.js /app/src/config.js

# Compilar o projeto
RUN npm run build

# Expor a porta (Railway define automaticamente)
EXPOSE 21465

# Comando para iniciar
CMD ["npm", "start"]