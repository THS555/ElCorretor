# 🔔 Guia Completo: Implementar Notificações Push

## 3️⃣ NOTIFICAÇÕES PUSH (Procedimento Passo a Passo)

### Visão Geral

Notificações push alertam você em tempo real quando:
- ✅ Novo lead encontrado
- ✅ Novo imóvel disponível
- ✅ Match entre lead e imóvel
- ✅ Ação importante no app

---

## 🏗️ Arquitetura

```
┌─────────────────┐
│  ElCorretor App │ (Samsung S24 Ultra)
│   (Frontend)    │
└────────┬────────┘
         │
    Firebase Cloud Messaging (FCM)
         │
┌────────▼────────┐
│ Firebase Console│ (Gerenciar notificações)
└────────┬────────┘
         │
┌────────▼────────────────┐
│ ElCorretor Backend      │
│ (Express + tRPC)        │
│ Envia notificações      │
└────────────────────────┘
```

---

## 📋 Pré-requisitos

- ✅ Projeto Firebase criado
- ✅ Google Cloud Console ativo
- ✅ Credenciais de servidor Firebase

---

## 🔥 Passo 1: Criar Projeto Firebase

### 1.1 Acessar Firebase Console

1. Ir para: https://console.firebase.google.com/
2. Clicar em **"Criar projeto"**
3. Preencher:
   - **Nome do projeto**: `ElCorretor`
   - **Aceitar termos**: ✅
4. Clicar em **"Continuar"**

### 1.2 Ativar Google Analytics (Opcional)

1. Selecionar **"Não ativar"** (para começar rápido)
2. Clicar em **"Criar projeto"**
3. Aguardar 2-3 minutos

**Resultado:**
```
✅ Projeto criado: ElCorretor
✅ ID do projeto: elcorretor-abc123
```

---

## 🔐 Passo 2: Gerar Credenciais

### 2.1 Criar Chave de Servidor

1. No Firebase Console, clicar em **⚙️ Configurações** (canto superior esquerdo)
2. Clicar em **"Contas de serviço"**
3. Clicar em **"Gerar nova chave privada"**
4. Clicar em **"Gerar chave"**
5. Arquivo `elcorretor-abc123-firebase-adminsdk.json` será baixado

**Guardar este arquivo com segurança!**

### 2.2 Copiar Credenciais

Abrir arquivo JSON e copiar:
```json
{
  "type": "service_account",
  "project_id": "elcorretor-abc123",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...",
  "client_email": "firebase-adminsdk-xyz@elcorretor-abc123.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

---

## 📱 Passo 3: Configurar App Mobile

### 3.1 Instalar Firebase no ElCorretor

```bash
cd /home/ubuntu/elcorretor-app

# Instalar dependências
pnpm add firebase expo-notifications expo-constants
```

### 3.2 Criar Arquivo de Configuração

Criar arquivo: `client/src/config/firebase.ts`

```typescript
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyDxxx...",
  authDomain: "elcorretor-abc123.firebaseapp.com",
  projectId: "elcorretor-abc123",
  storageBucket: "elcorretor-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456",
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export async function requestNotificationPermission() {
  try {
    const token = await getToken(messaging, {
      vapidKey: "sua-chave-publica-aqui"
    });
    
    if (token) {
      console.log("Token FCM:", token);
      return token;
    }
  } catch (error) {
    console.error("Erro ao obter token:", error);
  }
}

export { messaging };
```

### 3.3 Registrar Token no Backend

No arquivo `client/src/pages/ConfigPage.tsx`, adicionar:

```typescript
import { requestNotificationPermission } from '@/config/firebase';
import { trpc } from '@/lib/trpc';

export default function ConfigPage() {
  const registerToken = trpc.system.registerNotificationToken.useMutation();

  const handleEnableNotifications = async () => {
    try {
      const token = await requestNotificationPermission();
      
      if (token) {
        // Enviar token para backend
        await registerToken.mutateAsync({ 
          token,
          platform: 'android'
        });
        
        console.log("✅ Notificações ativadas!");
      }
    } catch (error) {
      console.error("Erro:", error);
    }
  };

  return (
    <div>
      <button onClick={handleEnableNotifications}>
        Ativar Notificações
      </button>
    </div>
  );
}
```

---

## 🔧 Passo 4: Configurar Backend

### 4.1 Instalar Firebase Admin SDK

```bash
cd /home/ubuntu/elcorretor-app

pnpm add firebase-admin
```

### 4.2 Criar Arquivo de Notificações

Criar: `server/notifications.ts`

```typescript
import admin from 'firebase-admin';
import * as serviceAccount from '../firebase-adminsdk.json';

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as any),
});

export async function sendNotification(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  try {
    const message = {
      notification: {
        title,
        body,
      },
      data: data || {},
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default',
        },
      },
      webpush: {
        headers: {
          TTL: '86400',
        },
      },
    };

    const response = await admin.messaging().send({
      ...message,
      token,
    } as any);

    console.log('✅ Notificação enviada:', response);
    return response;
  } catch (error) {
    console.error('❌ Erro ao enviar notificação:', error);
    throw error;
  }
}

export async function sendMulticastNotification(
  tokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>
) {
  try {
    const message = {
      notification: {
        title,
        body,
      },
      data: data || {},
      android: {
        priority: 'high',
      },
    };

    const response = await admin.messaging().sendMulticast({
      ...message,
      tokens,
    } as any);

    console.log(`✅ ${response.successCount} notificações enviadas`);
    return response;
  } catch (error) {
    console.error('❌ Erro ao enviar notificações:', error);
    throw error;
  }
}
```

### 4.3 Adicionar Procedimento tRPC

No arquivo `server/routers.ts`, adicionar:

```typescript
import { sendNotification } from './notifications';

export const appRouter = router({
  // ... outros routers
  
  system: router({
    // ... outros procedures
    
    registerNotificationToken: protectedProcedure
      .input(z.object({
        token: z.string(),
        platform: z.enum(['android', 'ios', 'web']),
      }))
      .mutation(async ({ ctx, input }) => {
        // Salvar token no banco de dados
        await db.insert(notificationTokens).values({
          userId: ctx.user.id,
          token: input.token,
          platform: input.platform,
          createdAt: new Date(),
        });

        return { success: true };
      }),

    sendTestNotification: protectedProcedure
      .mutation(async ({ ctx }) => {
        // Buscar token do usuário
        const userToken = await db
          .select()
          .from(notificationTokens)
          .where(eq(notificationTokens.userId, ctx.user.id))
          .limit(1);

        if (!userToken[0]) {
          throw new Error('Nenhum token registrado');
        }

        // Enviar notificação de teste
        await sendNotification(
          userToken[0].token,
          '🎉 ElCorretor',
          'Notificações ativadas com sucesso!',
          { type: 'test' }
        );

        return { success: true };
      }),
  }),
});
```

---

## 🎯 Passo 5: Enviar Notificações Automáticas

### 5.1 Quando Novo Lead é Encontrado

```typescript
// Em: server/propertyRouter.ts

export const propertyRouter = router({
  socialMedia: router({
    search: protectedProcedure
      .input(z.object({
        platform: z.enum(['facebook', 'instagram', 'all']),
        keywords: z.array(z.string()),
        cities: z.array(z.string()),
      }))
      .mutation(async ({ ctx, input }) => {
        // Buscar leads
        const leads = await searchSocialMediaLeads(input);

        // Para cada novo lead, enviar notificação
        for (const lead of leads) {
          const userTokens = await db
            .select()
            .from(notificationTokens)
            .where(eq(notificationTokens.userId, ctx.user.id));

          for (const tokenRecord of userTokens) {
            await sendNotification(
              tokenRecord.token,
              '🔥 Novo Lead Encontrado!',
              `${lead.name} está procurando ${lead.propertyType}`,
              {
                leadId: lead.id.toString(),
                type: 'new_lead',
              }
            );
          }
        }

        return { success: true, leadsFound: leads.length };
      }),
  }),
});
```

### 5.2 Quando Novo Imóvel Corresponde ao Lead

```typescript
// Em: server/propertyRouter.ts

export const propertyRouter = router({
  property: router({
    findMatches: protectedProcedure
      .input(z.object({
        leadId: z.number(),
      }))
      .query(async ({ ctx, input }) => {
        // Buscar matches
        const matches = await findPropertyMatches(input.leadId);

        // Se houver matches, notificar
        if (matches.length > 0) {
          const userTokens = await db
            .select()
            .from(notificationTokens)
            .where(eq(notificationTokens.userId, ctx.user.id));

          for (const tokenRecord of userTokens) {
            await sendNotification(
              tokenRecord.token,
              '🎯 Imóvel Encontrado!',
              `${matches.length} imóvel(is) corresponde(m) ao seu lead`,
              {
                leadId: input.leadId.toString(),
                type: 'property_match',
                matchCount: matches.length.toString(),
              }
            );
          }
        }

        return matches;
      }),
  }),
});
```

---

## 📊 Passo 6: Testar Notificações

### 6.1 Enviar Notificação de Teste

1. Abrir ElCorretor no celular
2. Ir para **Configurações**
3. Clicar em **"Ativar Notificações"**
4. Clicar em **"Enviar Teste"**
5. Você deve receber uma notificação no celular

### 6.2 Verificar Logs

```bash
# Ver logs do backend
tail -f .manus-logs/devserver.log

# Procurar por:
# ✅ Notificação enviada: ...
# ❌ Erro ao enviar notificação: ...
```

---

## 🎨 Personalizar Notificações

### Ícone e Cor

```typescript
const message = {
  android: {
    notification: {
      sound: 'default',
      channelId: 'default',
      icon: 'ic_notification', // Seu ícone
      color: '#00D084', // Cor esmeralda
      clickAction: 'FLUTTER_NOTIFICATION_CLICK',
    },
  },
};
```

### Som Customizado

```typescript
const message = {
  android: {
    notification: {
      sound: 'notification_sound', // Arquivo em: res/raw/notification_sound.mp3
    },
  },
};
```

---

## 📊 Monitorar Notificações

### Firebase Console

1. Ir para: https://console.firebase.google.com/
2. Clicar em **"Cloud Messaging"**
3. Ver estatísticas:
   - Notificações enviadas
   - Taxa de entrega
   - Engajamento

---

## 🆘 Solução de Problemas

### "Token não registrado"
```bash
# Verificar se app tem permissão de notificações
# No celular: Configurações > Apps > ElCorretor > Notificações
```

### "Notificação não chega"
```bash
# Verificar:
# 1. App está aberto ou em background?
# 2. Conexão de internet ativa?
# 3. Token é válido? (Expiram após 60 dias)
```

### "Erro: Invalid registration token"
```bash
# Token expirou, solicitar novo:
await requestNotificationPermission();
```

---

## ✅ Checklist de Notificações

- [ ] Projeto Firebase criado
- [ ] Credenciais baixadas
- [ ] Firebase Admin SDK instalado
- [ ] Arquivo de configuração criado
- [ ] Notificações instaladas no frontend
- [ ] Procedimento tRPC criado
- [ ] Notificação de teste funcionando
- [ ] Notificações automáticas configuradas
- [ ] Ícone e cor personalizados
- [ ] Logs verificados

---

## 📞 Suporte

- [Firebase Documentation](https://firebase.google.com/docs)
- [Cloud Messaging Guide](https://firebase.google.com/docs/cloud-messaging)
- [Expo Notifications](https://docs.expo.dev/push-notifications/overview/)

---

**Status:** ✅ Pronto para implementar!

Próximas etapas:
1. Criar projeto Firebase
2. Instalar dependências
3. Configurar backend
4. Testar notificações
5. Ativar notificações automáticas
