# 🚀 Guia de Deploy ElCorretor (Stack das Vantagens)

Para quem busca a **combinação mais fácil, rápida e com mais benefícios (Custo Zero)**, esta é a recomendação "Padrão Ouro":

## 🏆 A Combinação Vencedora

| Componente | Opção Recomendada | Vantagem Principal |
| :--- | :--- | :--- |
| **Frontend** | **Netlify** / **Vercel** | Líderes em performance, deploy automático do GitHub e SSL grátis. |
| **Backend** | **Render** | Gerenciamento mais simples para Node.js e logs fáceis de ler. |
### 3. Deploy no Vercel (Frontend)
Se você estiver com dificuldades para importar o projeto no Vercel, siga estes passos:
1. Certifique-se de que o **Root Directory** no Vercel está configurado como `./` (raiz).
2. O Vercel deve detectar automaticamente as configurações do arquivo `vercel.json` que acabei de criar.
3. **Variáveis de Ambiente**: No dashboard do Vercel, adicione a variável `VITE_TRPC_URL` com a URL do seu backend no Render (ex: `https://seu-app.onrender.com/api/trpc`).

### 4. Deploy no Render (Backend)
- **Root Directory**: `./` (raiz)
- **Build Command**: `pnpm run build`
- **Start Command**: `pnpm run start`
- **Variáveis**: Adicione `DATABASE_URL`, `KAFKA_BROKERS`, etc.

---

## 1. Banco de Dados (Aiven.io) - O Coração
A primeira coisa que você precisa é do banco. Sem ele, nada funciona.
1. No [Aiven.io](https://aiven.io/), selecione **MySQL**.
2. Escolha **DigitalOcean** ou **AWS** (região `sa-east-1` ou `us-east-1`).
3. Pegue a `Service URI` (ex: `mysql://user:pass@host:port/dbname`).
4. **Dica**: Salve essa URL, ela será usada no Backend.

## 3. Web App / Frontend (React) - Vercel
1. Crie uma conta na [Vercel](https://vercel.com/).
2. Importe seu repositório.
3. A Vercel detectará o Vite automaticamente.
4. Em **Environment Variables**, adicione:
   - `VITE_TRPC_URL`: `https://sua-api-no-render.com/api/trpc`
5. Clique em **Deploy**.

---

## 📱 Gerando o APK (Android)
Para o Samsung S24 Ultra, utilize o **Expo EAS**:
1. Instale o CLI: `npm install -g eas-cli`
2. Logue: `eas login`
3. Configure: `eas build:configure`
4. Gere o APK: `eas build --platform android --profile preview`

---

## Estratégia de Captação Ativa
Com o app no ar:
1. **Landing Pages**: Compartilhe o link `/imovel/venda/ID` nas suas redes sociais.
2. **Matching**: O sistema agora prioriza automaticamente leads da mesma cidade e com perfil financeiro compatível.
3. **WhatsApp**: Use os botões de ação direta para reduzir o tempo de resposta.
