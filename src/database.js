// Módulo de integração com PostgreSQL para WPPConnect
const { Pool } = require('pg');

// Usar DATABASE_URL do Railway ou URL de teste
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:JSMILEgFjNUKNEWGiZGhHBwiTdwGZlQP@shuttle.proxy.rlwy.net:20118/railway';

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Função principal para salvar mensagem
async function saveMessage(message, session = 'default') {
  try {
    // Extrair dados da mensagem
    const messageData = {
      message_id: message.id || message.messageId || `${Date.now()}_${Math.random()}`,
      session_name: session,
      from_number: message.from || message.author,
      from_name: message.notifyName || message.pushName || message.sender?.pushname,
      to_number: message.to,
      body: message.body || message.caption || message.text || '',
      type: message.type || 'text',
      media_url: message.fileUrl || message.mediaUrl,
      is_group: message.isGroupMsg || false,
      group_name: message.chat?.name || message.chatName,
      is_sent: message.fromMe || false,
      timestamp: message.t || message.timestamp || Math.floor(Date.now() / 1000),
      raw_data: JSON.stringify(message)
    };

    const query = `
      INSERT INTO whatsapp_messages (
        message_id, session_name, from_number, from_name,
        to_number, body, type, media_url,
        is_group, group_name, is_sent, timestamp, raw_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (message_id) DO UPDATE SET
        body = EXCLUDED.body,
        raw_data = EXCLUDED.raw_data
      RETURNING id;
    `;

    const values = [
      messageData.message_id,
      messageData.session_name,
      messageData.from_number,
      messageData.from_name,
      messageData.to_number,
      messageData.body,
      messageData.type,
      messageData.media_url,
      messageData.is_group,
      messageData.group_name,
      messageData.is_sent,
      messageData.timestamp,
      messageData.raw_data
    ];

    const result = await pool.query(query, values);
    console.log(`[DB] Mensagem salva: ${messageData.from_number} -> ${messageData.body?.substring(0, 50)}`);
    return result.rows[0].id;

  } catch (error) {
    console.error('[DB] Erro ao salvar mensagem:', error.message);
    // Não lançar erro para não quebrar o fluxo do WPPConnect
    return null;
  }
}

// Função para inicializar o banco
async function initDatabase() {
  try {
    // Testar conexão
    const client = await pool.connect();
    console.log('[DB] ✅ PostgreSQL conectado com sucesso');
    
    // Verificar se tabela existe
    const result = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'whatsapp_messages'
      );
    `);
    
    if (result.rows[0].exists) {
      console.log('[DB] ✅ Tabela whatsapp_messages encontrada');
    } else {
      console.log('[DB] ⚠️  Tabela whatsapp_messages não existe - criar schema primeiro');
    }
    
    client.release();
  } catch (error) {
    console.error('[DB] ❌ Erro ao conectar:', error.message);
  }
}

module.exports = {
  saveMessage,
  initDatabase,
  pool
};