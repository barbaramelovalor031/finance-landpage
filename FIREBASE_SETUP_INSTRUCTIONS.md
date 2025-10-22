# 🔥 Configuração do Firebase - Passo a Passo

## 📋 Informações do Projeto
- **Project ID**: `automatic-bond-462415-h6` 
- **Console**: https://console.firebase.google.com

## 🚀 Passos para Configuração

### 1. Acesse o Firebase Console
1. Vá para: https://console.firebase.google.com
2. Selecione o projeto: **automatic-bond-462415-h6**

### 2. Configure a Web App
1. No painel do projeto, clique em **"Project Settings"** (ícone de engrenagem)
2. Vá para a aba **"General"**
3. Role para baixo até **"Your apps"**
4. Se não tiver uma Web app, clique em **"Add app"** e escolha **"Web"** (</>)
5. Registre o app com o nome: **"Project Toolkit Valor"**

### 3. Copie as Configurações
Após registrar a app, você verá um código similar a este:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...", // ← COPIE ESTE VALOR
  authDomain: "automatic-bond-462415-h6.firebaseapp.com",
  projectId: "automatic-bond-462415-h6",
  storageBucket: "automatic-bond-462415-h6.appspot.com",
  messagingSenderId: "123456789", // ← COPIE ESTE VALOR
  appId: "1:123456789:web:abcd..." // ← COPIE ESTE VALOR
};
```

### 4. Atualize o arquivo .env
Substitua no arquivo `.env`:
- `VITE_FIREBASE_API_KEY` → valor do `apiKey`
- `VITE_FIREBASE_MESSAGING_SENDER_ID` → valor do `messagingSenderId` 
- `VITE_FIREBASE_APP_ID` → valor do `appId`

### 5. Configure Authentication
1. No menu lateral, clique em **"Authentication"**
2. Clique em **"Get started"**
3. Vá para a aba **"Sign-in method"**
4. Clique em **"Google"** e **"Enable"**
5. Adicione o seu domínio nos **"Authorized domains"**:
   - `localhost` (para desenvolvimento)
   - `valorcapitalgroup.com` (para produção)

### 6. Configure Firestore Database
1. No menu lateral, clique em **"Firestore Database"**
2. Clique em **"Create database"**
3. Escolha **"Start in test mode"** (temporariamente)
4. Selecione a região mais próxima (ex: `southamerica-east1`)

### 7. Configure Storage (Opcional)
1. No menu lateral, clique em **"Storage"**
2. Clique em **"Get started"**
3. Aceite as regras padrão por enquanto

## ✅ Verificação
Após configurar tudo:
1. Restart o servidor de desenvolvimento: `npm run dev`
2. Acesse http://localhost:5173
3. Tente fazer login com sua conta Google da Valor

## 🔐 Regras de Segurança do Firestore
Após testar, substitua as regras do Firestore por estas (mais seguras):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários só podem acessar seus próprios projetos
    match /projects/{document} {
      allow read, write: if request.auth != null 
        && request.auth.uid == resource.data.userId;
    }
    
    // Usuários só podem acessar seu próprio perfil
    match /users/{userId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == userId;
    }
    
    // Logs de auditoria (apenas leitura para o próprio usuário)
    match /audit_logs/{document} {
      allow read: if request.auth != null 
        && request.auth.uid == resource.data.userId;
      allow write: if request.auth != null;
    }
  }
}
```

## 🆘 Problemas Comuns
- **"Invalid API key"**: Verifique se copiou a API key corretamente
- **"Domain not authorized"**: Adicione `localhost` nos Authorized domains
- **"Permission denied"**: Configure as regras de segurança do Firestore

## 📞 Suporte
Se tiver dúvidas, verifique:
1. Console do navegador para erros específicos
2. Firebase Console > Project Settings > General
3. Authentication > Settings > Authorized domains
