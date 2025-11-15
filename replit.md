# SSL Guardian - Monitor de Certificados SSL/TLS

## Visão Geral
Sistema completo de monitoramento de certificados SSL/TLS desenvolvido com Next.js 15 (App Router), permitindo que administradores visualizem e gerenciem a validade de certificados de múltiplos domínios de forma centralizada.

## Status do Projeto
✅ Implementação completa conforme PRD
✅ Todos os requisitos funcionais implementados
✅ Servidor rodando sem erros
✅ Cron job configurado e funcionando

## Arquitetura

### Stack Tecnológica
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS
- **Backend**: Next.js API Routes (App Router)
- **Banco de Dados**: SQLite com Prisma ORM
- **Agendamento**: node-cron
- **Linguagem**: TypeScript
- **Verificação SSL**: Módulo TLS nativo do Node.js

### Estrutura do Projeto
```
├── app/
│   ├── api/
│   │   ├── urls/
│   │   │   ├── route.ts (GET/POST - CRUD)
│   │   │   └── [id]/route.ts (GET/PUT/DELETE)
│   │   └── cron/
│   │       └── check-certificates/route.ts
│   ├── url/[id]/page.tsx (Detalhes + Histórico)
│   ├── layout.tsx
│   ├── page.tsx (Dashboard)
│   └── globals.css
├── components/
│   ├── url-table.tsx
│   ├── url-form.tsx
│   ├── delete-modal.tsx
│   └── status-badge.tsx
├── lib/
│   ├── prisma.ts (Singleton)
│   ├── ssl-checker.ts (Verificação SSL/TLS)
│   ├── status.ts (Lógica de status)
│   ├── utils.ts (Utilitários)
│   └── cron.ts (Job agendado)
├── prisma/
│   └── schema.prisma
├── instrumentation.ts (Inicializa cron no startup)
└── next.config.ts

```

## Funcionalidades Implementadas

### ✅ RF01 - Cadastro de URL (Create)
- Formulário com validação de URL
- Verificação imediata do certificado SSL ao cadastrar
- Campos: URL (obrigatório), Nome/Alias (opcional)

### ✅ RF02 - Listagem de URLs (Read)
- Tabela responsiva com todas as URLs monitoradas
- Colunas: Nome/Alias, URL, Data de Expiração, Dias Restantes, Status, Ações
- **Ordenação por urgência**: EXPIRED > CRITICAL > WARNING > ERROR > VALID > PENDING
- Dentro de cada status, ordena por dias restantes (menores primeiro)

### ✅ RF03 - Lógica de Status
- 🟢 **VALID**: Mais de 30 dias para expirar
- 🟡 **WARNING**: Entre 7 e 30 dias para expirar
- 🔴 **CRITICAL**: Menos de 7 dias para expirar
- 🔴 **EXPIRED**: Certificado já expirado (dias negativos)
- ⚪ **ERROR**: Erro ao conectar ou obter certificado
- ⏳ **PENDING**: Aguardando primeira verificação

### ✅ RF04 - Editar URLs (Update)
- Permite alterar URL e Nome/Alias
- Reverifica certificado automaticamente ao editar URL
- Cria novo registro no histórico de verificações

### ✅ RF05 - Deletar URLs (Delete)
- Modal de confirmação antes de excluir
- Mensagem clara sobre perda de histórico
- Cascade delete: remove URL e todos os checks relacionados

### ✅ RF06 - Rotina de Monitoramento (Background Job)
- **Cron job automático**: Roda diariamente à meia-noite (0 0 * * *)
- Inicialização automática via `instrumentation.ts` no startup do servidor
- Verifica todos os certificados cadastrados
- Atualiza status e cria registros de verificação
- Registra jobs em tabela `ScheduledJob` com status e logs

### ✅ Funcionalidades Adicionais
- **Página de Detalhes**: Informações completas do certificado (issuer, subject, datas)
- **Histórico de Verificações**: Tabela com últimas 20 verificações de cada URL
- **Tempo de Resposta**: Registra tempo de resposta de cada verificação
- **Interface Responsiva**: Funciona em desktop e mobile
- **Feedback Visual**: Mensagens de sucesso/erro, loading states

## Decisões Técnicas

### Banco de Dados
- **SQLite com Prisma**: Simplicidade para desenvolvimento, fácil migração para PostgreSQL
- **Variável de ambiente**: `SQLITE_DATABASE_URL` (evita conflito com DATABASE_URL do Replit)

### Verificação SSL
- **Módulo TLS nativo**: Sem dependências externas, mais confiável
- **Timeout**: 10 segundos para evitar travamentos
- **Detalhes completos**: Captura issuer, subject, data de expiração e cadeia de certificação

### Ordenação por Urgência
- **Prioridade customizada**: Implementada em JavaScript após fetch do banco
- **Lógica clara**: Status de maior urgência primeiro, depois por dias restantes

### Cron Job
- **Instrumentation Hook**: Forma oficial do Next.js 15 para executar código no startup
- **Flag de inicialização**: Evita múltiplas instâncias do cron
- **Agendamento**: `0 0 * * *` (meia-noite todos os dias)

## Configuração do Ambiente

### Variáveis de Ambiente (.env)
```bash
SQLITE_DATABASE_URL=file:./prisma/dev.db
```

### Instalação
```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### Workflow Configurado
- Nome: "SSL Guardian Server"
- Comando: `npm run dev`
- Porta: 5000 (webview)
- Bind: 0.0.0.0 (permite acesso externo)

## Mudanças Recentes (15/11/2025)

### Correções Críticas
1. **Ordenação corrigida**: Implementada ordenação por prioridade de urgência conforme PRD
2. **Cron job auto-start**: Adicionado `instrumentation.ts` para inicialização automática
3. **DATABASE_URL**: Renomeado para `SQLITE_DATABASE_URL` para evitar conflito com variável do Replit

### Limpeza
- Removidos arquivos não utilizados (`app/api/init-cron/route.ts`, `app/api/urls/check-all/route.ts`)
- Configurações depreciadas removidas do `next.config.ts`

## Deploy e Ambientes

### ✅ Ambientes Compatíveis (Cron funciona automaticamente)
- **Replit Deployments** - Servidor persistente
- **VPS/Cloud VMs** (AWS EC2, Digital Ocean, Linode, etc)
- **Docker Containers** com servidor persistente
- **Render, Railway, Fly.io** (planos com servidores sempre ativos)

### ⚠️ Ambientes Serverless (Requer configuração adicional)
Para ambientes serverless como Vercel, Netlify Edge, AWS Lambda:

**LIMITAÇÃO**: O cron job com `node-cron` **não funciona** automaticamente em serverless, pois cada requisição cria uma instância efêmera.

**SOLUÇÕES**:
1. **Usar Vercel Cron Jobs**: Configure um cron que chama `/api/cron/check-certificates` diariamente
   ```json
   // vercel.json
   {
     "crons": [{
       "path": "/api/cron/check-certificates",
       "schedule": "0 0 * * *"
     }]
   }
   ```

2. **GitHub Actions**: Configure workflow que faz HTTP GET na API diariamente
   ```yaml
   # .github/workflows/check-ssl.yml
   name: Check SSL Certificates
   on:
     schedule:
       - cron: '0 0 * * *'
   jobs:
     check:
       runs-on: ubuntu-latest
       steps:
         - run: curl https://seu-app.vercel.app/api/cron/check-certificates
   ```

3. **Serviços externos**: EasyCron, cron-job.org, ou AWS EventBridge

### ✅ Verificação Manual
Independente do ambiente, você sempre pode executar verificações manuais:
- Via interface: Botão "Atualizar" no dashboard
- Via API: `GET /api/cron/check-certificates`

## Próximas Fases (Não Implementadas)
- Notificações por email para certificados em WARNING/CRITICAL
- Dashboard com gráficos e métricas
- Exportação de relatórios (CSV/PDF)
- Configurações personalizáveis de thresholds
- API REST pública para integrações
- Sistema de autenticação
- **Scheduler nativo para serverless** (integração com Vercel Cron, AWS EventBridge, etc)

## Notas Importantes
- **Sem autenticação**: Conforme especificado no PRD, não foi implementado sistema de login
- **Porta 5000**: Obrigatória para webview no Replit
- **Prisma Client**: Regenerado automaticamente no `postinstall`
- **Deployment**: Para produção serverless, configure cron externo (ver seção Deploy acima)
