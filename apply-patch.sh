#!/bin/sh
# Script para adicionar salvamento no PostgreSQL após o build

echo "[PATCH] Aplicando patch para PostgreSQL..."

# Copiar nossos arquivos para dist
cp /app/src/database.js /app/dist/database.js

# Adicionar código ao final do createSessionUtil.js compilado
# Este arquivo tem a função listenMessages onde as mensagens são processadas
cat >> /app/dist/util/createSessionUtil.js << 'EOF'

// PATCH: Interceptar mensagens para salvar no PostgreSQL
const database = require('../database');
database.initDatabase();

// Guardar referência da função original
const originalListenMessages = exports.listenMessages;

// Substituir com nossa versão que salva no banco
exports.listenMessages = async function(client, req) {
  // Adicionar nosso listener ANTES dos outros
  client.onMessage(async (message) => {
    try {
      await database.saveMessage(message, client.session);
      console.log('[DB] Mensagem salva no PostgreSQL');
    } catch (err) {
      console.error('[DB] Erro ao salvar:', err.message);
    }
  });
  
  // Chamar função original para manter comportamento padrão
  if (originalListenMessages) {
    return originalListenMessages.call(this, client, req);
  }
};

console.log('[PATCH] ✅ PostgreSQL integrado - mensagens serão salvas automaticamente');
EOF

echo "[PATCH] ✅ Patch aplicado com sucesso"