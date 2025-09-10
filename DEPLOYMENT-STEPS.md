# 📋 Deployment de Segunda Instância Railway - Passo a Passo

## 🎯 Objetivo
Criar uma segunda instância do WPPConnect no Railway para testar configurações de modo passivo sem afetar a instância de produção que está funcionando.

## ⚠️ Pré-requisitos
- [ ] GitHub CLI instalado e autenticado
- [ ] Railway CLI instalado e autenticado
- [ ] Acesso ao repositório GitHub: marcoz93/wppconnect-railway
- [ ] Instância de produção funcionando sem interferir com Baileys

## 📝 Checklist de Execução

### Fase 1: Preparação do Repositório GitHub

#### 1.1 Navegar para o diretório do projeto
```bash
cd /Users/marcus/Desktop/wpp-connect/railway-setup
```
- [ ] Executado
- [ ] Verificado: está no diretório correto

#### 1.2 Verificar status do Git
```bash
git status
```
- [ ] Executado
- [ ] Verificado: working directory limpo ou mudanças identificadas

#### 1.3 Criar nova branch baseada na main
```bash
git checkout -b passive-testing
```
- [ ] Executado
- [ ] Verificado: branch criada com `git branch`

### Fase 2: Configuração do Modo Passivo

#### 2.1 Criar novo arquivo de configuração
Criar arquivo `config-passive.js` com as seguintes modificações críticas:

**Mudanças Essenciais:**
```javascript
// CRÍTICO - Adicionar estas configurações que FALTAM no config atual:

// 1. Multi-device e prevenção de conflitos
multiDevice: true,              // ✅ NOVO: Habilita multi-dispositivo
takeoverOnConflict: false,      // ✅ NOVO: NÃO assume controle em conflitos
takeoverTimeoutMs: 0,           // ✅ NOVO: Desabilita timeout de takeover

// 2. Eventos mínimos para captura
webhook: {
  listenAcks: true,             // ✅ MUDAR: Era false, agora true para capturar
  onSelfMessage: true,          // ✅ MUDAR: Era false, agora true para capturar
  readMessage: false,           // ⚠️ MANTER: false para não marcar como lido
}

// 3. Isolamento de sessão
folderNameToken: './tokens/passive-testing',
customUserDataDir: './userData/passive-testing',

// 4. Browser args adicionais para modo passivo
browserArgs: [
  // ... args existentes ...
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows', 
  '--disable-renderer-backgrounding'
]

// 5. Handler de conflitos
statusFind: (status, session) => {
  if (status === 'CONFLICT') {
    console.log('Conflito detectado - mantendo modo passivo');
    return;
  }
}
```

- [ ] Arquivo criado
- [ ] Configurações aplicadas
- [ ] Verificado: diferenças com config.js original

#### 2.2 Renomear config.js atual para backup
```bash
cp config.js config-production.js
```
- [ ] Executado
- [ ] Verificado: backup criado

#### 2.3 Usar config-passive.js como novo config.js
```bash
cp config-passive.js config.js
```
- [ ] Executado
- [ ] Verificado: config.js atualizado

### Fase 3: Commit e Push para GitHub

#### 3.1 Adicionar mudanças ao Git
```bash
git add .
```
- [ ] Executado
- [ ] Verificado: `git status` mostra arquivos staged

#### 3.2 Commit com mensagem descritiva
```bash
git commit -m "feat: adiciona configuração de modo passivo para testes

- Habilita multiDevice e takeoverOnConflict=false
- Ativa eventos mínimos (listenAcks, onSelfMessage) 
- Adiciona isolamento de sessão
- Mantém readMessage=false para não interferir"
```
- [ ] Executado
- [ ] Verificado: commit criado com `git log`

#### 3.3 Push da nova branch para GitHub
```bash
git push origin passive-testing
```
- [ ] Executado
- [ ] Verificado: branch visível no GitHub

### Fase 4: Configuração no Railway

#### 4.1 Acessar Dashboard Railway
```
https://railway.com/project/4a461933-f163-410d-9c76-e36545d3b5c2
```
- [ ] Acessado
- [ ] Verificado: projeto atual visível

#### 4.2 Criar Novo Serviço (Opção A: Mesmo Projeto)
1. Click em "New Service"
2. Selecionar "GitHub Repo"
3. Escolher repositório: marcoz93/wppconnect-railway
4. **IMPORTANTE**: Selecionar branch `passive-testing`
5. Nomear serviço: "wppconnect-passive-test"

- [ ] Serviço criado
- [ ] Verificado: branch correta selecionada
- [ ] Verificado: deploy iniciado

#### 4.2 Alternativa: Criar Novo Projeto (Opção B: Isolamento Total)
1. Railway Dashboard → "New Project"
2. "Deploy from GitHub repo"
3. Selecionar: marcoz93/wppconnect-railway
4. Branch: `passive-testing`

- [ ] Projeto criado
- [ ] Verificado: isolado do projeto principal

#### 4.3 Aguardar Deploy Completar
- [ ] Deploy completo (5-7 minutos)
- [ ] Verificado: logs sem erros
- [ ] URL pública gerada

### Fase 5: Teste da Nova Instância

#### 5.1 Verificar Health Check
```bash
curl https://[NOVA-URL-RAILWAY]/
```
- [ ] Executado
- [ ] Resposta 200 OK recebida

#### 5.2 Gerar Token para Nova Sessão
```bash
curl -X POST "https://[NOVA-URL]/api/passive-test/THISISMYSECURETOKEN/generate-token"
```
- [ ] Token gerado
- [ ] Token anotado: _______________

#### 5.3 Iniciar Sessão e Gerar QR Code
```bash
curl -X POST "https://[NOVA-URL]/api/passive-test:[TOKEN]/start-session" \
  -H "Content-Type: application/json" \
  -d '{}'
```
- [ ] Sessão iniciada
- [ ] QR Code URL obtido

#### 5.4 Conectar WhatsApp
1. Abrir URL do QR Code no navegador
2. Escanear com WhatsApp
3. **IMPORTANTE**: Usar número diferente ou desconectar do teste anterior

- [ ] QR Code escaneado
- [ ] WhatsApp conectado
- [ ] Verificado: sessão ativa

### Fase 6: Validação

#### 6.1 Verificar Captura de Mensagens
1. Enviar mensagem teste para o número
2. Verificar logs do Railway
3. Verificar se webhook recebeu dados

```bash
# Ver logs
railway logs --service=wppconnect-passive-test
```

- [ ] Mensagem enviada
- [ ] Logs verificados
- [ ] Webhook recebeu dados

#### 6.2 Verificar Não-Interferência
1. Confirmar que Baileys continua funcionando
2. Testar envio/recebimento pela IA
3. Monitorar por 10 minutos

- [ ] Baileys funcionando
- [ ] Sem interferências detectadas
- [ ] Monitoramento completo

### Fase 7: Análise de Resultados

#### 7.1 Cenário: SUCESSO ✅
Se captura mensagens SEM interferir:
- [ ] Documentar configurações funcionais
- [ ] Preparar merge para produção
- [ ] Criar PR no GitHub

#### 7.2 Cenário: FALHA ❌
Se ainda há interferência:
- [ ] Identificar qual configuração causa problema
- [ ] Ajustar config-passive.js
- [ ] Repetir desde Fase 3

#### 7.3 Cenário: CAPTURA FALHA ⚠️
Se não captura mensagens:
- [ ] Verificar eventos habilitados
- [ ] Aumentar eventos gradualmente
- [ ] Testar cada mudança

### Fase 8: Limpeza (Opcional)

#### 8.1 Se teste concluído
```bash
# Voltar para branch main
git checkout main

# Deletar branch local se não for mais necessária
git branch -d passive-testing
```

#### 8.2 No Railway
- Pausar ou deletar serviço de teste
- Manter se for fazer mais testes

## 🔍 Comandos de Verificação Úteis

```bash
# Ver status atual
git status
git branch

# Ver diferenças entre configs
diff config.js config-production.js

# Ver logs Railway
railway logs --service=wppconnect-passive-test

# Testar webhook manualmente
curl -X POST "[WEBHOOK-URL]" \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

## ⚡ Troubleshooting

### Problema: Deploy falha no Railway
- Verificar Dockerfile
- Verificar logs de build
- Confirmar que config.js está correto

### Problema: QR Code não gera
- Verificar token correto
- Verificar URL correta
- Verificar logs para erros

### Problema: Interferência continua
- Revisar configurações multiDevice
- Verificar isolamento de sessão
- Considerar alternativas (horários diferentes, etc)

## 📊 Métricas de Sucesso

- [ ] Nova instância rodando independentemente
- [ ] Mensagens sendo capturadas
- [ ] Zero interferência com Baileys
- [ ] Webhook recebendo dados
- [ ] Logs limpos sem erros

---

**Última Atualização:** 09/09/2025
**Status:** Aguardando execução
**Próximo Passo:** Começar pela Fase 1.1