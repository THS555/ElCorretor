# 📱 Guia Completo: Gerar APK com Expo

## 1️⃣ GERAR APK (Procedimento Passo a Passo)

### Pré-requisitos:
- ✅ Conta Expo criada (você já tem)
- ✅ Node.js instalado no PC
- ✅ Git instalado

### Passo 1: Fazer Login no Expo

```bash
# Abrir terminal/cmd no diretório do projeto
cd /home/ubuntu/elcorretor-app

# Fazer login com sua conta Expo
eas login

# Será solicitado:
# - Email da conta Expo
# - Senha
# - Autenticação 2FA (se ativada)
```

**Resultado esperado:**
```
✅ Logged in as: seu-email@gmail.com
```

---

### Passo 2: Configurar Projeto no Expo

```bash
# Inicializar EAS no projeto (primeira vez)
eas init

# Será perguntado:
# 1. "Create a new EAS project?" → Digitar: y (sim)
# 2. "Project ID" → Deixar em branco e pressionar Enter (vai gerar automaticamente)
```

**Resultado esperado:**
```
✅ Project created: elcorretor-app
✅ EAS initialized successfully
```

---

### Passo 3: Gerar APK

```bash
# Comando para gerar APK
eas build --platform android

# Será perguntado:
# 1. "Build type" → Digitar: apk (não aab)
# 2. "Managed workflow" → Digitar: y (sim)
# 3. "Build profile" → Deixar em branco (usar padrão)
```

**Resultado esperado:**
```
✅ Build started
✅ Build ID: xxxxxxxx
🔄 Building... (5-10 minutos)
```

---

### Passo 4: Acompanhar Build

```bash
# Ver status do build em tempo real
eas build:list

# Ou acessar dashboard:
# https://expo.dev/accounts/seu-usuario/projects/elcorretor-app/builds
```

**Status possíveis:**
- 🟡 `QUEUED` - Aguardando início
- 🟠 `IN_PROGRESS` - Compilando
- 🟢 `FINISHED` - Concluído! ✅

---

### Passo 5: Download do APK

Quando o build terminar:

**Opção A: Via Terminal**
```bash
# Listar builds disponíveis
eas build:list

# Copiar o link do APK (aparece em "Artifacts")
# Colar no navegador e fazer download
```

**Opção B: Via Dashboard**
1. Ir para: https://expo.dev/accounts/seu-usuario/projects/elcorretor-app/builds
2. Clicar no build concluído (status FINISHED)
3. Clicar em "Download" no arquivo `.apk`

**Resultado:**
- Arquivo `app-release.apk` baixado no PC
- Tamanho: ~50-100 MB

---

### Passo 6: Instalar no Samsung S24 Ultra

#### Opção A: Via USB (Recomendado)

```bash
# 1. Conectar celular ao PC via USB
# 2. No celular:
#    - Ativar "Modo de Desenvolvedor"
#    - Ir para: Configurações > Sobre o telefone
#    - Tocar 7x em "Número da compilação"
#    - Voltar para Configurações > Opções do desenvolvedor
#    - Ativar "Depuração USB"

# 3. No PC, executar:
adb install app-release.apk

# Resultado:
# ✅ Success
```

#### Opção B: Via Email/WhatsApp

1. Enviar arquivo `app-release.apk` para seu email
2. Abrir email no celular
3. Fazer download do arquivo
4. Abrir arquivo e instalar
5. Permitir instalação de "Fontes desconhecidas"

#### Opção C: Via QR Code

1. Fazer upload do APK para um servidor (ex: Google Drive)
2. Gerar QR code do link
3. Escanear com câmera do S24 Ultra
4. Instalar

---

### Passo 7: Primeira Execução

```
1. Abrir app "ElCorretor"
2. Fazer login com conta Manus
3. Permitir permissões:
   - Localização
   - Câmera
   - Armazenamento
4. Pronto! App funcionando no celular
```

---

## 🆘 Solução de Problemas

### "Erro: APK not found"
```bash
# Verificar se build terminou
eas build:list

# Se ainda estiver IN_PROGRESS, aguarde mais tempo
```

### "Erro: adb: command not found"
```bash
# Instalar Android SDK Platform Tools
# Windows: https://developer.android.com/studio/releases/platform-tools
# Mac: brew install android-platform-tools
# Linux: sudo apt install android-tools-adb
```

### "Erro: device not found"
```bash
# Verificar conexão USB
# Ativar Depuração USB no celular
# Tentar: adb devices
```

### "Erro: Installation failed"
```bash
# Desinstalar versão anterior
adb uninstall com.elcorretor.app

# Tentar novamente
adb install app-release.apk
```

### "App não conecta ao servidor"
```bash
# Verificar URL do servidor em:
# client/src/const.ts

# Se usar localhost, trocar por IP da máquina:
# const API_URL = "http://192.168.1.100:3000"
```

---

## 📊 Resumo do Processo

| Etapa | Tempo | Comando |
|-------|-------|---------|
| Login | 1 min | `eas login` |
| Inicializar | 2 min | `eas init` |
| Build | 10 min | `eas build --platform android` |
| Download | 5 min | Via dashboard |
| Instalação | 2 min | `adb install app-release.apk` |
| **Total** | **~20 min** | |

---

## ✅ Checklist Final

- [ ] Conta Expo criada e logada
- [ ] EAS CLI instalado (`eas --version`)
- [ ] Projeto inicializado com `eas init`
- [ ] Build gerado com `eas build --platform android`
- [ ] APK baixado
- [ ] Samsung S24 Ultra conectado via USB
- [ ] Depuração USB ativada
- [ ] APK instalado com `adb install`
- [ ] App abrindo normalmente
- [ ] Login funcionando

---

## 🔗 Links Úteis

- [Expo Dashboard](https://expo.dev)
- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [Android SDK Tools](https://developer.android.com/studio/releases/platform-tools)
- [Troubleshooting](https://docs.expo.dev/build/troubleshooting/)

---

**Dúvidas?** Volte aqui com a mensagem de erro exata!
