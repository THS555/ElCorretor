# 🔗 Guia de Integração: Facebook e Instagram Graph API

## 2️⃣ INTEGRAÇÃO COM REDES SOCIAIS

### Visão Geral

O ElCorretor busca leads em Facebook e Instagram analisando postagens, comentários e mensagens que mencionam palavras-chave como "casa", "terreno", "imóvel", etc.

**Como funciona:**
1. Você configura tokens de acesso do Facebook/Instagram
2. App busca automaticamente posts com suas palavras-chave
3. Extrai dados de contato dos autores (nome, email, telefone)
4. Salva como "leads" no seu banco de dados

---

## 📋 Pré-requisitos

- ✅ Conta Facebook/Meta Business
- ✅ Acesso ao Meta Business Manager
- ✅ Permissões de desenvolvedor

---

## 🔑 Passo 1: Criar Aplicação no Meta

### 1.1 Acessar Meta Developers

1. Ir para: https://developers.facebook.com/
2. Clicar em **"Log In"** (canto superior direito)
3. Fazer login com conta Facebook

### 1.2 Criar Novo App

1. Clicar em **"My Apps"** (menu superior)
2. Clicar em **"Create App"**
3. Selecionar tipo: **"Business"**
4. Preencher formulário:
   - **App Name**: `ElCorretor Leads`
   - **App Contact Email**: seu-email@gmail.com
   - **App Purpose**: Selecionar "Other"
5. Clicar em **"Create App"**

**Resultado:**
```
✅ App ID: 1234567890
✅ App Secret: abc123def456...
```

---

## 🔐 Passo 2: Gerar Access Token

### 2.1 Acessar Graph API Explorer

1. No dashboard do app, clicar em **"Tools"** → **"Graph API Explorer"**
2. Ou ir direto para: https://developers.facebook.com/tools/explorer/

### 2.2 Gerar Token

1. No campo **"Application"** (canto superior esquerdo), selecionar seu app
2. No campo **"Get Token"**, clicar em **"Generate Access Token"**
3. Selecionar permissões necessárias:
   ```
   - pages_read_engagement
   - pages_read_user_profile
   - instagram_basic
   - instagram_graph_user_profile
   - leads_retrieval
   ```
4. Clicar em **"Generate"**

**Resultado:**
```
✅ Access Token: EAABs4ZBZBs8BAO...
```

### 2.3 Converter para Token de Longa Duração

O token gerado expira em 1 hora. Para uso em produção, converter para token de 60 dias:

```bash
# Substituir seus valores
APP_ID="1234567890"
APP_SECRET="abc123def456..."
SHORT_LIVED_TOKEN="EAABs4ZBZBs8BAO..."

# Executar no terminal
curl -X GET "https://graph.instagram.com/access_token?grant_type=fb_exchange_token&client_id=$APP_ID&client_secret=$APP_SECRET&access_token=$SHORT_LIVED_TOKEN"
```

**Resultado:**
```json
{
  "access_token": "EAABs4ZBZBs8BAO...",
  "token_type": "bearer"
}
```

---

## 🔍 Passo 3: Testar API

### 3.1 Buscar Posts no Facebook

```bash
# Substituir valores
ACCESS_TOKEN="seu-token-aqui"
PAGE_ID="seu-page-id"

# Buscar posts com palavra-chave
curl -X GET "https://graph.facebook.com/v18.0/$PAGE_ID/feed?fields=message,created_time,permalink_url,comments.limit(10)&access_token=$ACCESS_TOKEN"
```

**Resultado esperado:**
```json
{
  "data": [
    {
      "message": "Vendo casa em Nova Santa Rita com 3 quartos",
      "created_time": "2026-02-05T10:00:00+0000",
      "permalink_url": "https://facebook.com/...",
      "comments": {
        "data": [
          {
            "message": "Qual o preço?",
            "from": {
              "name": "João Silva",
              "id": "123456"
            }
          }
        ]
      }
    }
  ]
}
```

### 3.2 Buscar Posts no Instagram

```bash
# Substituir valores
ACCESS_TOKEN="seu-token-aqui"
IG_BUSINESS_ACCOUNT_ID="seu-ig-account-id"

# Buscar posts com hashtag
curl -X GET "https://graph.instagram.com/v18.0/$IG_BUSINESS_ACCOUNT_ID/ig_hashtag_search?user_id=$IG_BUSINESS_ACCOUNT_ID&hashtag_name=imovel&access_token=$ACCESS_TOKEN"
```

---

## 🛠️ Passo 4: Integrar no ElCorretor

### 4.1 Salvar Tokens no App

1. Abrir ElCorretor no celular
2. Ir para **Configurações** → **Redes Sociais**
3. Colar tokens:
   - **Facebook Access Token**: `EAABs4ZBZBs8BAO...`
   - **Instagram Access Token**: `EAABs4ZBZBs8BAO...`
4. Clicar em **"Salvar"**

### 4.2 Ativar Busca Automática

1. Em **Configurações** → **Redes Sociais**
2. Ativar toggle **"Busca Automática"**
3. Selecionar frequência:
   - Diária
   - A cada 6 horas
   - A cada hora
4. Clicar em **"Salvar"**

---

## 📊 Passo 5: Usar Busca de Leads

### 5.1 Buscar Manualmente

1. Abrir aba **"Buscar Leads"**
2. Selecionar plataforma: **Facebook** ou **Instagram**
3. Adicionar palavras-chave:
   - "casa"
   - "terreno"
   - "imóvel"
   - "apartamento"
4. Adicionar cidades:
   - "Nova Santa Rita"
   - "Porto Alegre"
5. Clicar em **"Buscar Leads"**

### 5.2 Resultado

O app vai:
1. Buscar posts com suas palavras-chave
2. Extrair dados de contato dos autores
3. Salvar como leads no banco de dados
4. Mostrar lista com:
   - Nome do lead
   - Email (se disponível)
   - Telefone (se disponível)
   - Tipo de imóvel procurado
   - Orçamento estimado

---

## 🔄 Passo 6: Automatizar Scraping

### 6.1 Agendar Busca Automática

```bash
# No servidor (backend), configurar cron job
# Arquivo: server/jobs/socialMediaLeads.ts

import cron from 'node-cron';

// Buscar leads a cada 6 horas
cron.schedule('0 */6 * * *', async () => {
  console.log('Buscando leads em redes sociais...');
  
  // Chamar função de busca
  await searchSocialMediaLeads({
    platforms: ['facebook', 'instagram'],
    keywords: ['casa', 'terreno', 'imóvel'],
    cities: ['nova santa rita'],
  });
});
```

### 6.2 Receber Notificações

Quando novos leads forem encontrados:
1. Notificação push no celular
2. Email com resumo
3. Alerta no app

---

## ⚙️ Configuração Avançada

### Filtros de Leads

Você pode filtrar leads por:

```javascript
{
  minBudget: 100000,      // Orçamento mínimo
  maxBudget: 500000,      // Orçamento máximo
  propertyType: 'casa',   // Tipo de imóvel
  bedrooms: 3,            // Número de quartos
  city: 'nova santa rita', // Cidade
  language: 'pt',         // Idioma
  minEngagement: 10,      // Mínimo de interações
}
```

### Análise de Sentimento

O app analisa o sentimento do post para qualificar o lead:

```
🟢 Positivo: "Adorei essa casa! Muito legal!"
🟡 Neutro: "Vendo casa com 3 quartos"
🔴 Negativo: "Que imóvel horrível"
```

---

## 🚨 Limitações e Considerações

### Rate Limits

- Facebook: 200 requisições por hora
- Instagram: 200 requisições por hora
- Aumentar limite: Contatar Meta

### Dados Disponíveis

Nem todos os dados estão disponíveis:
- ✅ Nome do autor (público)
- ✅ Foto de perfil (público)
- ⚠️ Email (apenas se compartilhado publicamente)
- ❌ Telefone (privado, não acessível)

### Conformidade

- ✅ LGPD (Lei Geral de Proteção de Dados)
- ✅ GDPR (Europa)
- ✅ Termos do Facebook/Instagram

---

## 🔗 Permissões Necessárias

| Permissão | Descrição |
|-----------|-----------|
| `pages_read_engagement` | Ler posts e comentários |
| `pages_read_user_profile` | Ler perfil de usuários |
| `instagram_basic` | Acesso básico Instagram |
| `instagram_graph_user_profile` | Perfil de usuários Instagram |
| `leads_retrieval` | Recuperar leads |

---

## 📞 Suporte Meta

- [Facebook Developers](https://developers.facebook.com/)
- [Instagram Graph API Docs](https://developers.facebook.com/docs/instagram-api/)
- [Rate Limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting)

---

## ✅ Checklist de Integração

- [ ] Conta Meta Business criada
- [ ] App criado em Meta Developers
- [ ] Access Token gerado
- [ ] Token convertido para 60 dias
- [ ] Permissões configuradas
- [ ] API testada com curl
- [ ] Tokens salvos no ElCorretor
- [ ] Busca automática ativada
- [ ] Primeiro lead encontrado
- [ ] Notificações funcionando

---

**Próximo passo:** Implementar notificações push (Passo 3)
