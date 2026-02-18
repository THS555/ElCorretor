# 📱 ElCorretor - Guia Passo a Passo para Gerar APK

## ✅ Projeto Pronto para Build

Seu projeto ElCorretor está 100% configurado e pronto para gerar o APK. Siga os passos abaixo:

---

## 🚀 PASSO 1: Preparar seu PC

### 1.1 Instalar Node.js (se não tiver)
- Baixe em: https://nodejs.org/ (versão LTS)
- Instale normalmente

### 1.2 Instalar Git (se não tiver)
- Baixe em: https://git-scm.com/
- Instale normalmente

### 1.3 Verificar instalação
Abra o terminal/cmd e execute:
```bash
node --version
npm --version
git --version
```

---

## 🔐 PASSO 2: Login no Expo

Abra o terminal/cmd e execute:

```bash
npm install -g eas-cli
eas login
```

Será solicitado:
- **Email**: Sua conta Expo
- **Senha**: Sua senha Expo
- **2FA**: Se ativada, confirme

Resultado esperado:
```
✅ Logged in as: seu-email@gmail.com
```

---

## 📁 PASSO 3: Clonar/Preparar o Projeto

Se você já tem o projeto no PC:
```bash
cd /caminho/do/projeto/elcorretor-app
```

Se não tem, clone do Git:
```bash
git clone https://github.com/seu-usuario/elcorretor-app.git
cd elcorretor-app
```

---

## 📦 PASSO 4: Instalar Dependências

```bash
npm install
# ou
pnpm install
```

Aguarde até terminar (pode levar alguns minutos).

---

## 🏗️ PASSO 5: Gerar o APK

Execute o comando:

```bash
eas build --platform android --profile preview
```

Será perguntado:
- **"Build type"** → Deixe como `apk` (padrão)
- **"Managed workflow"** → Deixe como padrão

Resultado esperado:
```
✅ Build started
Build ID: xxxxxxxx
🔄 Building... (5-10 minutos)
```

---

## ⏳ PASSO 6: Acompanhar o Build

Enquanto o build está sendo gerado, você pode:

**Opção A: Ver no terminal**
```bash
eas build:list
```

**Opção B: Ver no dashboard**
Acesse: https://expo.dev/accounts/seu-usuario/projects/elcorretor-app/builds

Status possíveis:
- 🟡 `QUEUED` - Aguardando
- 🟠 `IN_PROGRESS` - Compilando
- 🟢 `FINISHED` - Pronto! ✅

---

## 📥 PASSO 7: Download do APK

Quando o status for `FINISHED`:

**Opção A: Via Terminal**
```bash
eas build:list
```
Copie o link do arquivo `.apk` e abra no navegador

**Opção B: Via Dashboard**
1. Acesse: https://expo.dev/accounts/seu-usuario/projects/elcorretor-app/builds
2. Clique no build concluído (FINISHED)
3. Clique em "Download"

Arquivo baixado: `app-release.apk` (~80 MB)

---

## 📱 PASSO 8: Instalar no Samsung S24 Ultra

### Opção A: Via Email (Mais Fácil)

1. Envie o arquivo `app-release.apk` para seu email
2. Abra o email no S24 Ultra
3. Faça download do arquivo
4. Abra o arquivo e instale
5. Permita instalação de "Fontes desconhecidas" se solicitado

### Opção B: Via USB (Recomendado para Desenvolvedores)

1. Conecte o S24 Ultra ao PC via USB
2. No celular:
   - Vá para: **Configurações > Sobre o telefone**
   - Toque 7x em **"Número da compilação"**
   - Volte para **Configurações > Opções do desenvolvedor**
   - Ative **"Depuração USB"**

3. No PC, execute:
```bash
adb install app-release.apk
```

Resultado:
```
✅ Success
```

### Opção C: Via QR Code

1. Faça upload do APK para Google Drive
2. Compartilhe o link
3. Gere QR code do link em: https://qr-code-generator.com/
4. Escaneie com câmera do S24 Ultra
5. Instale

---

## ✨ PASSO 9: Primeira Execução

1. Abra o app **"ElCorretor"** no S24 Ultra
2. Faça login com sua conta Manus
3. Permita as permissões solicitadas:
   - ✅ Localização
   - ✅ Câmera
   - ✅ Armazenamento
4. 🎉 Pronto! App funcionando offline

---

## 🆘 Solução de Problemas

### ❌ "Erro: eas: command not found"
```bash
npm install -g eas-cli
```

### ❌ "Erro: Not logged in"
```bash
eas login
```

### ❌ "Erro: Build failed"
- Verifique se `app.json` está correto
- Verifique se `eas.json` existe
- Tente novamente: `eas build --platform android --profile preview`

### ❌ "Erro: APK not found"
- Aguarde mais tempo (o build pode levar 10-15 minutos)
- Verifique o status: `eas build:list`

### ❌ "Erro: adb: command not found"
Instale Android SDK Platform Tools:
- **Windows**: https://developer.android.com/studio/releases/platform-tools
- **Mac**: `brew install android-platform-tools`
- **Linux**: `sudo apt install android-tools-adb`

### ❌ "Erro: Installation failed"
```bash
adb uninstall com.elcorretor.app
adb install app-release.apk
```

### ❌ "App não conecta ao servidor"
Se usar localhost, trocar por IP da máquina em `client/src/const.ts`:
```typescript
const API_URL = "http://192.168.1.100:3000"
```

---

## 📊 Resumo do Tempo Total

| Etapa | Tempo |
|-------|-------|
| Login | 1 min |
| Instalar dependências | 3 min |
| Build | 10 min |
| Download | 2 min |
| Instalação | 1 min |
| **Total** | **~17 min** |

---

## ✅ Checklist Final

- [ ] Node.js instalado
- [ ] EAS CLI instalado (`eas --version`)
- [ ] Logado no Expo (`eas login`)
- [ ] Projeto clonado/preparado
- [ ] Dependências instaladas (`npm install`)
- [ ] Build gerado (`eas build --platform android --profile preview`)
- [ ] APK baixado
- [ ] S24 Ultra conectado
- [ ] APK instalado
- [ ] App abrindo normalmente
- [ ] Login funcionando

---

## 🎯 Funcionalidades Ativas no APK

✅ Dashboard de Metas e Comissões com VGV
✅ Cadastro de Clientes com comissões individuais
✅ Cadastro de Imóveis com câmera de medição
✅ Mapa com filtros (valor, tamanho, bairro, financiamento)
✅ Financiamento com 420 parcelas padrão
✅ Botões Premium sofisticados
✅ Skeleton de carregamento
✅ Integração com Firebase, Twilio e Shotstack
✅ Modo offline com SQLite local

---

## 🔗 Links Úteis

- [Expo Dashboard](https://expo.dev)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [Android SDK Tools](https://developer.android.com/studio/releases/platform-tools)
- [Troubleshooting](https://docs.expo.dev/build/troubleshooting/)

---

## 📞 Dúvidas?

Se encontrar algum problema, volte com a mensagem de erro exata!

**Boa sorte! 🚀**
