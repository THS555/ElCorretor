# 📱 Guia de Geração do APK - ElCorretor

## Opção 1: Gerar APK Online (Recomendado)

### Pré-requisitos:
1. Conta no [Expo](https://expo.dev) (grátis)
2. EAS CLI instalado: `npm install -g eas-cli`

### Passos:

```bash
# 1. Fazer login no Expo
eas login

# 2. Gerar APK para Android
eas build --platform android

# 3. Selecionar opções:
# - Build type: apk (não aab)
# - Managed workflow: yes
# - Esperar o build completar (5-10 minutos)

# 4. Download do APK
# Link será fornecido após conclusão
```

## Opção 2: Gerar APK Localmente

### Pré-requisitos:
- Android SDK instalado
- Java JDK 11+
- Node.js 16+

### Passos:

```bash
# 1. Instalar dependências
pnpm install

# 2. Build do projeto web
pnpm build

# 3. Gerar APK com Expo
eas build --platform android --local

# 4. APK estará em: ./dist/app-release.apk
```

## Opção 3: Usar Expo Go (Desenvolvimento Rápido)

```bash
# 1. Instalar Expo Go no Samsung S24 Ultra
# - Play Store: https://play.google.com/store/apps/details?id=host.exp.exponent

# 2. Iniciar servidor de desenvolvimento
pnpm dev

# 3. Escanear QR code com Expo Go
# - Abrir Expo Go no celular
# - Escanear QR code exibido no terminal
# - App carregará em tempo real
```

## Instalando o APK no Samsung S24 Ultra

### Via USB:
```bash
# 1. Conectar celular ao PC via USB
# 2. Ativar "Depuração USB" nas Configurações do Desenvolvedor
# 3. Executar:
adb install app-release.apk
```

### Via Email/Download:
1. Fazer download do APK
2. Transferir para o celular
3. Abrir arquivo e instalar

### Via QR Code:
1. Gerar QR code do link de download
2. Escanear com câmera do celular
3. Instalar

## Solução de Problemas

### "APK não instala"
- Verificar se "Instalar de fontes desconhecidas" está ativado
- Ir para: Configurações > Segurança > Fontes desconhecidas

### "Erro de permissões"
- Verificar permissões em app.json
- Recompilar APK

### "App não conecta ao servidor"
- Verificar URL do servidor em `client/src/const.ts`
- Certificar que servidor está rodando
- Usar IP da máquina em vez de localhost

## Próximas Etapas

Após instalar o APK:

1. **Configurar Redes Sociais**
   - Ir para Configurações
   - Adicionar tokens de Facebook/Instagram
   - Ativar busca automática de leads

2. **Cadastrar Sites de Imobiliárias**
   - Ir para Scraping
   - Adicionar URL da Gaucha Imobiliária
   - Executar scraping manual

3. **Começar a Buscar Leads**
   - Ir para Buscar Leads
   - Configurar palavras-chave
   - Executar busca

## Suporte

Para mais informações:
- [Documentação Expo](https://docs.expo.dev)
- [EAS Build Guide](https://docs.expo.dev/build/introduction/)
- [React Native Docs](https://reactnative.dev)
