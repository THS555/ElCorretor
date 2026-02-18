# 📖 Manual do Usuário - ElCorretor v2.0

## 🎯 Visão Geral

ElCorretor é um aplicativo profissional para corretores de imóvel que automatiza a busca de clientes (leads) em redes sociais e busca de imóveis em sites de imobiliárias.

**Funcionalidades Principais:**
- 🔍 Buscar leads em Facebook e Instagram
- 🕷️ Scraping automático de sites de imobiliárias
- 🎯 Matching inteligente (conectar leads com imóveis)
- 📍 Mapa interativo de imóveis
- 💰 Simulador de financiamento MCMV
- 👥 Gestão de clientes

---

## 📱 Instalação

### Passo 1: Gerar APK
```bash
eas build --platform android
```

### Passo 2: Instalar no Samsung S24 Ultra
1. Fazer download do APK
2. Transferir para o celular
3. Abrir arquivo e instalar
4. Permitir permissões solicitadas

### Passo 3: Login
- Usar conta Manus (criar em https://manus.im)
- Email e senha

---

## 🏠 Tela Home

A tela inicial mostra:
- **Imóveis Ativos**: Total de propriedades cadastradas
- **Clientes**: Total de leads/clientes
- **Visualizações**: Estatísticas de visualizações
- **Mapa**: Status do mapa interativo

### Ações Rápidas:
- **+ Novo Imóvel**: Cadastrar imóvel manualmente
- **Ver Mapa**: Visualizar imóveis no mapa
- **Clientes**: Gerenciar leads/clientes
- **Buscar Leads**: Encontrar clientes em redes sociais
- **Scraping**: Buscar imóveis em sites
- **Financiamento**: Simular financiamento MCMV
- **Configurações**: Ajustes do app

---

## 🔍 Buscar Leads (Redes Sociais)

### Como Funciona:
1. Abrir aba **"Buscar Leads"**
2. Selecionar plataforma (Facebook, Instagram ou Ambas)
3. Adicionar palavras-chave (ex: "casa", "terreno", "imóvel")
4. Adicionar cidades (ex: "Nova Santa Rita")
5. Clicar em **"Buscar Leads"**

### Resultado:
- Lista de clientes encontrados
- Nome, email, telefone
- Tipo de imóvel procurado
- Orçamento
- Status do lead

### Ações:
- **Ver Detalhes**: Abrir perfil completo do lead
- **Encontrar Imóveis**: Buscar imóveis que correspondem ao lead

---

## 🕷️ Scraping de Imobiliárias

### Como Funciona:
1. Abrir aba **"Scraping"**
2. Adicionar nova fonte:
   - **Nome**: Ex: "Gaucha Imobiliária"
   - **URL**: Ex: www.gauchaimobiliaria.com.br
   - **CSS Selector**: Elemento HTML dos cards (opcional)
3. Clicar em **"Adicionar Fonte"**
4. Clicar em **"Executar Agora"** para buscar imóveis

### Resultado:
- Imóveis encontrados são salvos automaticamente
- Aparecem na aba "Imóveis"
- Podem ser visualizados no mapa

### Sites Populares:
- Gaucha Imobiliária: www.gauchaimobiliaria.com.br
- Vivastreet: www.vivastreet.com.br
- OLX: www.olx.com.br

---

## 🎯 Matching de Leads e Imóveis

### Como Funciona:
1. Abrir um lead em **"Buscar Leads"**
2. Clicar em **"Encontrar Imóveis"**
3. Sistema busca imóveis que correspondem:
   - Preço (dentro do orçamento do lead)
   - Número de quartos
   - Tipo de imóvel (casa, terreno, apartamento)
   - Localização

### Score de Matching:
- **0-100 pontos**
- 50+ = Recomendado
- 75+ = Muito bom
- 90+ = Excelente match

---

## 🗺️ Mapa Interativo

### Funcionalidades:
- Visualizar imóveis no mapa
- Filtrar por tipo (casa, terreno, apartamento)
- Filtrar por preço
- Clicar em marcador para ver detalhes
- Calcular distância entre imóveis

### Controles:
- Zoom: Pinçar na tela
- Mover: Arrastar com dedo
- Filtros: Botões no topo

---

## 💰 Simulador de Financiamento MCMV

### Como Funciona:
1. Abrir aba **"Financiamento"**
2. Preencher dados:
   - Valor do imóvel
   - Entrada (% ou valor)
   - Prazo (meses)
   - Taxa de juros (%)
3. Resultado aparece automaticamente

### Resultado:
- Valor da parcela mensal
- Total de juros
- Total a pagar
- Simulação de diferentes cenários

---

## 👥 Gestão de Clientes

### Adicionar Cliente:
1. Abrir aba **"Clientes"**
2. Clicar em **"+ Novo Cliente"**
3. Preencher dados:
   - Nome
   - Email
   - Telefone
   - Tipo de imóvel procurado
   - Orçamento
4. Salvar

### Gerenciar Cliente:
- **Ver Detalhes**: Abrir perfil completo
- **Editar**: Modificar informações
- **Encontrar Imóveis**: Buscar propriedades ideais
- **Histórico**: Ver interações anteriores

---

## ⚙️ Configurações

### Geral:
- Nome do app
- Tema (escuro/claro)
- Notificações

### Redes Sociais:
- Adicionar token do Facebook
- Adicionar token do Instagram
- Ativar/desativar busca automática

### Scraping:
- Agendar scraping automático
- Configurar frequência (diária, semanal)
- Gerenciar fontes

### Dados:
- Sincronizar com Kenlo
- Importar/exportar dados
- Backup automático

---

## 🔐 Segurança e Privacidade

### Dados Pessoais:
- Todos os dados são criptografados
- Armazenados em servidor seguro
- Apenas você tem acesso

### Permissões:
- Localização: Para mapa interativo
- Câmera: Para escanear documentos
- Contatos: Para sincronizar clientes

---

## 🆘 Solução de Problemas

### App não conecta ao servidor
- Verificar conexão de internet
- Tentar novamente em alguns minutos
- Reiniciar app

### Leads não aparecem
- Verificar palavras-chave
- Verificar cidades configuradas
- Tentar busca novamente

### Scraping não encontra imóveis
- Verificar URL do site
- Verificar CSS selector
- Tentar outro site

### Erro de login
- Verificar email e senha
- Resetar senha em https://manus.im
- Limpar cache do app

---

## 💡 Dicas e Truques

### Otimizar Busca de Leads:
- Use palavras-chave específicas
- Adicione múltiplas cidades
- Busque regularmente (diariamente)
- Salve leads promissores

### Otimizar Scraping:
- Adicione vários sites
- Agende scraping automático
- Monitore novos imóveis
- Contate leads rapidamente

### Matching Eficiente:
- Qualifique leads antes de buscar imóveis
- Use filtros de preço
- Considere localização
- Comunique rapidamente

---

## 📞 Suporte

### Problemas Técnicos:
- Email: support@manus.im
- Chat: https://help.manus.im

### Feedback e Sugestões:
- Enviar via app (Configurações > Feedback)
- Email: feedback@elcorretor.com

### Documentação:
- Guia de instalação: BUILD_APK.md
- Guia técnico: README_DEV.md

---

## 🚀 Próximas Atualizações

Planejado para futuras versões:
- Integração com WhatsApp
- Notificações push
- Análise de mercado
- Relatórios automáticos
- Integração com CRM

---

**Versão**: 2.0.0  
**Última atualização**: Fevereiro 2026  
**Desenvolvido por**: Manus Team
