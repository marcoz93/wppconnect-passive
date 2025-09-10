-- Schema para armazenar mensagens do WhatsApp
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    message_id VARCHAR(255) UNIQUE NOT NULL,
    session_name VARCHAR(100) NOT NULL,
    
    -- Informações do remetente/destinatário
    from_number VARCHAR(50),
    from_name VARCHAR(255),
    to_number VARCHAR(50),
    to_name VARCHAR(255),
    
    -- Conteúdo da mensagem
    body TEXT,
    type VARCHAR(50), -- text, image, video, audio, document, etc
    media_url TEXT,
    
    -- Metadados
    is_group BOOLEAN DEFAULT FALSE,
    group_id VARCHAR(50),
    group_name VARCHAR(255),
    
    -- Status
    is_forwarded BOOLEAN DEFAULT FALSE,
    is_reply BOOLEAN DEFAULT FALSE,
    is_sent BOOLEAN DEFAULT FALSE, -- true = enviada, false = recebida
    is_read BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    timestamp BIGINT NOT NULL, -- timestamp original do WhatsApp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- JSON completo para análise posterior
    raw_data JSONB,
    
    -- Controle de sincronização
    synced_to_sheets BOOLEAN DEFAULT FALSE,
    synced_at TIMESTAMP,
    
    -- Índices para performance
    INDEX idx_session (session_name),
    INDEX idx_timestamp (timestamp DESC),
    INDEX idx_from (from_number),
    INDEX idx_sync (synced_to_sheets, created_at)
);

-- Tabela para armazenar eventos/status
CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    session_name VARCHAR(100) NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- connected, disconnected, qr_code, etc
    event_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_session_event (session_name, created_at DESC)
);

-- View para facilitar consultas
CREATE OR REPLACE VIEW recent_messages AS
SELECT 
    m.*,
    CASE 
        WHEN m.is_sent THEN 'sent'
        ELSE 'received'
    END as direction,
    to_timestamp(m.timestamp/1000) as message_time
FROM messages m
ORDER BY m.timestamp DESC
LIMIT 100;