module.exports = {
  secretKey: 'THISISMYSECURETOKEN',
  host: 'https://$RAILWAY_PUBLIC_DOMAIN',
  port: process.env.PORT || 21465,
  deviceName: 'WppConnect-Monitor', // Nome diferente para identificar
  poweredBy: 'WPPConnect-Server',
  startAllSession: true,
  tokenStoreType: 'file',
  maxListeners: 15,
  customUserDataDir: './userDataDir/',
  
  // WEBHOOK - Configurado para Google Sheets
  webhook: {
    url: 'https://script.google.com/macros/s/AKfycbyDvxwkBiwPihYq9bdDlZIegaWpSf-6DDLoY2fznml-vz-9di2rP4j1QZSCl64zwXw9UQ/exec',
    autoDownload: false,        // NÃO baixa mídia automaticamente
    uploadS3: false,
    readMessage: false,          // ❌ NÃO marca mensagens como lidas
    allUnreadOnStart: false,     // NÃO processa mensagens antigas
    listenAcks: false,           // NÃO monitora confirmações de leitura
    onPresenceChanged: false,    // NÃO monitora status online
    onParticipantsChanged: false,
    onReactionMessage: false,    // NÃO monitora reações
    onPollResponse: false,
    onRevokedMessage: false,
    onLabelUpdated: false,
    onSelfMessage: false,        // NÃO monitora próprias mensagens
    ignore: ['status@broadcast'],
  },
  
  // WEBSOCKET - Desabilitado
  websocket: {
    autoDownload: false,
    uploadS3: false,
  },
  
  // CHATWOOT - Desabilitado
  chatwoot: {
    sendQrCode: false,
    sendStatus: false,
  },
  
  // ARCHIVE - Desabilitado
  archive: {
    enable: false,
    waitTime: 10,
    daysToArchive: 45,
  },
  
  // LOG - Reduzido para economizar recursos
  log: {
    level: 'error', // Apenas erros críticos
    logger: ['console'],
  },
  
  // OPÇÕES DE CRIAÇÂO - Modo stealth
  createOptions: {
    browserArgs: [
      '--disable-web-security',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu',
      '--silent',  // Modo silencioso
      '--disable-notifications', // Sem notificações
      '--disable-logging', // Menos logs
    ],
    headless: true,
    
    // CONFIGURAÇÕES IMPORTANTES PARA NÃO INTERFERIR
    autoClose: 0, // Não fecha automaticamente
    updatesLog: false, // Não loga atualizações
    disableSpins: true, // Desabilita animações
    disableWelcome: true, // Sem mensagem de boas vindas
    
    // CRÍTICO: Configurações do Puppeteer para modo observador
    puppeteerOptions: {
      userDataDir: './userDataDir/',
      args: [
        '--disable-setuid-sandbox',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ]
    },
    
    // IMPORTANTE: Não interferir com mensagens
    sendStatusToDevice: false, // NÃO envia status para dispositivo
    waitForLogin: false, // NÃO espera login
    
    // Configurações de sessão para modo observador
    session: {
      sendReadStatus: false, // ❌ NUNCA marca como lido
      syncUnreadMessages: false, // NÃO sincroniza não lidas
      markMessagesRead: false, // ❌ NUNCA marca mensagens
    }
  }
};