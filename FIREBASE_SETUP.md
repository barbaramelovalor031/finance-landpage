# 🔥 Firebase Setup Guide - Project Toolkit

## � Prerequisites
- Google Account
- Firebase Project
- Valor Capital Group email (@valorcapitalgroup.com)

## 🚀 Quick Setup (Valor Team)

### 1. Environment Variables
The Google Client ID is already configured for Valor Capital Group. Just copy `.env.example` to `.env` and fill in your Firebase credentials:

```bash
cp .env.example .env
```

### 2. Firebase Console Setup

1. **Go to [Firebase Console](https://console.firebase.google.com/)**
2. **Create new project** (or use existing)
3. **Enable Authentication:**
   - Go to Authentication > Sign-in method
   - Enable Google provider
   - The authorized domain is already configured for valorcapitalgroup.com

4. **Enable Firestore:**
   - Go to Firestore Database
   - Create database in production mode
   - Copy the config values to your `.env`

5. **Security Rules** (IMPORTANT):
   - Go to Firestore Database > Rules
   - Copy the rules from `firestore.rules` file

### 3. Get Your Firebase Config

1. Go to Project Settings (⚙️) > General
2. Scroll down to "Your apps"
3. Click the Web icon (`</>`)
4. Copy the config and update your `.env` file:

```env
VITE_FIREBASE_API_KEY="your-api-key-here"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

## 🏃‍♂️ Running the Project

```bash
npm install
npm run dev
```

## 🔐 Security Features (Already Configured)

✅ **Domain Restriction**: Only @valorcapitalgroup.com emails  
✅ **Data Encryption**: Sensitive URLs encrypted  
✅ **Audit Logging**: All actions logged  
✅ **Rate Limiting**: Prevents abuse  
✅ **Input Validation**: Sanitizes all inputs  
✅ **Real-time Security**: Live updates with security  

## 🛡️ Security Levels

- **PUBLIC**: No encryption
- **INTERNAL**: Standard access (default)
- **CONFIDENTIAL**: URL encrypted
- **RESTRICTED**: URL encrypted + audit trail

## 📊 Database Structure

```
users/
  {uid}/
    - email, displayName, createdAt, etc.

projects/
  {projectId}/
    - title, description, url (encrypted if confidential)
    - userId, securityLevel, createdAt, etc.

audit_logs/
  {logId}/
    - action, userId, timestamp, details
```

## 🚀 Deploy

### Opção 1: Firebase Hosting (Recomendado)

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login no Firebase
firebase login

# Inicializar projeto
firebase init hosting

# Build da aplicação
npm run build

# Deploy
firebase deploy
```

### Opção 2: Vercel/Netlify

1. Conecte seu repositório GitHub
2. Configure as variáveis de ambiente
3. Deploy automático

## 🔒 Recursos de Segurança Implementados

### ✅ Autenticação
- Google OAuth 2.0
- Perfis de usuário no Firestore
- Controle de sessão

### ✅ Autorização
- Regras de segurança Firestore
- Isolamento por usuário
- Validação de dados

### ✅ Criptografia
- URLs sensíveis criptografadas (AES-256)
- Chaves derivadas do UID do usuário
- Diferentes níveis de segurança

### ✅ Auditoria
- Log de todas as ações
- Rastreabilidade completa
- Metadados de segurança

### ✅ Rate Limiting
- Proteção contra abuso
- Limites por usuário
- Janela deslizante

### ✅ Validação
- Sanitização de entrada
- Validação de URLs
- Filtro de domínios maliciosos

## 📊 Estrutura do Banco de Dados

### Collections

```
📁 users/{userId}
  - uid: string
  - email: string
  - displayName: string
  - createdAt: timestamp
  - lastLoginAt: timestamp
  - loginCount: number

📁 projects/{projectId}
  - title: string
  - description: string
  - url: string (pode estar criptografada)
  - category: string
  - userId: string
  - securityLevel: string
  - isEncrypted: boolean
  - isActive: boolean
  - createdAt: timestamp
  - updatedAt: timestamp

📁 audit_logs/{logId}
  - action: string
  - projectId: string
  - userId: string
  - timestamp: timestamp
  - metadata: object
```

## 🎯 Níveis de Segurança

- **PUBLIC**: Sem criptografia
- **INTERNAL**: Proteção padrão
- **CONFIDENTIAL**: URLs criptografadas
- **RESTRICTED**: Máxima segurança

## 📞 Suporte

Em caso de dúvidas na configuração:
1. Verifique se todas as variáveis de ambiente estão configuradas
2. Confirme se as regras do Firestore foram aplicadas
3. Teste a autenticação Google primeiro
4. Verifique o console do navegador para erros

## 🔧 Troubleshooting

### Erro de autenticação
- Verifique se o domínio está autorizado no Firebase Auth
- Confirme se as credenciais estão corretas

### Erro de permissão Firestore
- Verifique se as regras foram aplicadas corretamente
- Teste com regras mais permissivas temporariamente

### URLs não carregando
- Verifique se o protocolo https:// está presente
- Confirme se o domínio não está na lista de bloqueio
