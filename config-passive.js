module.exports = {
  secretKey: 'THISISMYSECURETOKEN',
  host: 'https://$RAILWAY_PUBLIC_DOMAIN',
  port: process.env.PORT || 21465,
  deviceName: 'WppConnect-PassiveTest', // Nome diferente para identificar
  poweredBy: 'WPPConnect-Server',
  startAllSession: true,
  tokenStoreType: 'file',
  maxListeners: 15,
  customUserDataDir: './userDataDir/',
  
  // CONFIGURAÇÕES CRÍTICAS PARA MODO PASSIVO
  multiDevice: true,              // ✅ NOVO: Habilita multi-dispositivo
  takeoverOnConflict: false,      // ✅ NOVO: NÃO assume controle em conflitos
  takeoverTimeoutMs: 0,           // ✅ NOVO: Desabilita timeout de takeover
  
  // WEBHOOK - Modo Passivo com Captura Mínima
  webhook: {
    url: 'https://script.google.com/macros/s/AKfycbyDvxwkBiwPihYq9bdDlZIegaWpSf-6DDLoY2fznml-vz-9di2rP4j1QZSCl64zwXw9UQ/exec',
    autoDownload: false,        // NÃO baixa mídia automaticamente
    uploadS3: false,
    readMessage: false,         // ❌ CRÍTICO: NÃO marca mensagens como lidas
    allUnreadOnStart: false,    // NÃO processa mensagens antigas
    listenAcks: true,           // ✅ ATIVADO: Monitora mensagens (sem marcar como lidas)
    onPresenceChanged: false,   // NÃO monitora status online
    onParticipantsChanged: false,
    onReactionMessage: false,   // NÃO monitora reações
    onPollResponse: false,
    onRevokedMessage: false,
    onLabelUpdated: false,
    onSelfMessage: true,        // ✅ ATIVADO: Monitora próprias mensagens enviadas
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
  
  // OPÇÕES DE CRIAÇÃO - Modo stealth com configurações passivas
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
      // NOVOS ARGS PARA MODO PASSIVO
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-background-networking',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-sync',
      '--disable-translate',
      '--mute-audio',
      '--metrics-recording-only'
    ],
    headless: true,
    devtools: false,
    useChrome: true,
    debug: false,
    
    // CONFIGURAÇÕES IMPORTANTES PARA NÃO INTERFERIR
    autoClose: 0, // Não fecha automaticamente
    updatesLog: false, // Não loga atualizações
    disableSpins: true, // Desabilita animações
    disableWelcome: true, // Sem mensagem de boas vindas
    
    // ISOLAMENTO DE SESSÃO
    folderNameToken: './tokens/passive-testing',
    createPathFileToken: true,
    
    // CRÍTICO: Configurações do Puppeteer para modo observador
    puppeteerOptions: {
      userDataDir: './userData/passive-testing/',
      headless: true,
      args: [
        '--disable-setuid-sandbox',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu',
        '--disable-features=VizDisplayCompositor'
      ],
      defaultViewport: null,
      ignoreHTTPSErrors: true
    },
    
    // IMPORTANTE: Não interferir com mensagens
    sendStatusToDevice: false, // NÃO envia status para dispositivo
    waitForLogin: false, // NÃO espera login
    
    // Configurações de sessão para modo observador
    session: {
      sendReadStatus: false, // ❌ NUNCA marca como lido
      syncUnreadMessages: false, // NÃO sincroniza não lidas
      markMessagesRead: false, // ❌ NUNCA marca mensagens
    },
    
    // Handler de conflitos
    statusFind: (status, session) => {
      if (status === 'CONFLICT') {
        console.log('Conflito detectado - mantendo modo passivo');
        return; // Não tenta resolver conflitos
      }
    }
  }
};