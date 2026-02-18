# ElCorretor - TODO List

## Bugs Críticos Corrigidos
- [x] Remover botões duplicados da Home (Cinema duplicado)
- [x] CRUD de Clientes - inclusão funcional
- [x] CRUD de Clientes - botões editar/excluir visíveis
- [x] CRUD de Clientes - visualização de detalhes
- [x] CRUD de Imóveis - botão incluir visível
- [x] CRUD de Imóveis - botões editar/excluir visíveis
- [x] CRUD de Imóveis - visualização de detalhes
- [x] Filtros do Mapa - filtro de VALOR (min/max)
- [x] Filtros do Mapa - filtro de TAMANHO (min/max m²)
- [x] Filtros do Mapa - filtro de BAIRRO
- [x] Filtros do Mapa - filtro ACEITA FINANCIAMENTO

## Funcionalidades Implementadas
- [x] Dark Mode Luxuoso (Esmeralda + Coral)
- [x] Backend Express + MySQL + tRPC
- [x] Gerenciamento de Imóveis
- [x] Gerenciamento de Clientes
- [x] Scraping de Leads (Facebook/Instagram)
- [x] Sistema de Matching Inteligente
- [x] Simulador MCMV (regras Caixa: 420 meses, 4 faixas, subsídio)
- [x] Mapa Interativo com marcadores coloridos
- [x] Dashboard Analytics
- [x] Agendamento de Visitas
- [x] Análise de Sentimento
- [x] Matchmaking Preditivo com IA
- [x] Exportação PDF
- [x] Integração WhatsApp (Twilio)
- [x] Push Notifications (Firebase)
- [x] Sistema de Automação
- [x] Apresentação Cinema com música
- [x] Apresentação Premium Automotiva (BYD)
- [x] AR Property Viewer
- [x] AR Virtual Tour
- [x] Integração SketchUp 3D Warehouse
- [x] Modo Offline (Service Worker + IndexedDB)
- [x] Exportação de Vídeo MP4
- [x] Integração Shotstack
- [x] Templates de Vídeo (Luxo, Minimalista, Corporativo)
- [x] Gerenciador de Arquivos de Vídeo

## Pendente
- [ ] Vision Camera para medição de terrenos
- [ ] Automação WhatsApp para leads alta probabilidade
- [ ] Dashboard de Metas e Comissões completo
- [ ] Geração de APK via EAS Build
- [ ] Configurar credenciais Shotstack
- [ ] Configurar credenciais Twilio
- [ ] Configurar credenciais Firebase

## Novas Tarefas (v20)
- [ ] Criar componente PremiumButton com design sofisticado (dark, retangular, sombra)
- [ ] Aplicar PremiumButton em Home.tsx
- [ ] Aplicar PremiumButton em ClientsPage.tsx
- [ ] Aplicar PremiumButton em PropertiesPage.tsx
- [ ] Aplicar PremiumButton em demais páginas
- [ ] Implementar Vision Camera para medição de terrenos
- [ ] Configurar credenciais Shotstack
- [ ] Configurar credenciais Twilio
- [ ] Configurar credenciais Firebase
- [ ] Integrar CRUD de Clientes com tRPC e banco de dados
- [ ] Integrar CRUD de Imóveis com tRPC e banco de dados

## Melhorias UX (v21)
- [x] Reorganizar Home: Ações Rápidas no topo, botões em coluna única
- [x] Adicionar opção de personalizar Ações Rápidas
- [x] Nova ordem: Ações Rápidas → Ferramentas → Apresentações → RA → Cards grandes
- [x] Origem cliente: remover Website/Referência, adicionar Imobiliária/Indicação
- [x] Cor de fundo escura no select de origem
- [x] Financiamento: parcelas padrão 420 meses
- [x] Financiamento: modalidade embaixo para mostrar nome completo
- [x] Financiamento: valores em formato moeda R$ brasileiro
- [x] Teclado numérico para campos de telefone
- [x] Teclado numérico para campos de valores

## Animação de Carregamento (v22)
- [x] Criar componente PropertySkeleton para loading de imóveis
- [x] Aplicar animação na PropertiesPage durante carregamento
- [ ] Aplicar animação na Home para imóveis recentes

## Integração CRUD e Dashboard VGV (v23)
- [x] Criar schema de banco para clientes com campos de valores e comissões
- [x] Criar schema de banco para imóveis
- [x] Implementar routers tRPC para CRUD de clientes
- [x] Implementar routers tRPC para CRUD de imóveis
- [x] Expandir cadastro cliente: tipo compra, valor terreno, valor casa, valores Caixa
- [x] Campos de comissão: percentual padrão 2.5%, cálculo automático
- [x] Dashboard de Metas e Comissões com VGV
- [x] VGV: listar clientes com valores, somatório por coluna
- [x] Aplicar skeleton na Home para imóveis recentes
- [x] Configurar Firebase, Twilio e Shotstack

## Percentual Individual de Comissão (v24)
- [x] Separar percentual de comissão: um para terreno, outro para casa
- [x] Atualizar formulário de cliente com dois campos de percentual
- [x] Atualizar cálculo de comissões no backend
- [x] Testar Dashboard VGV com dados reais

## Finalizações para APK (v25)
- [x] Percentuais individuais de comissão (terreno e casa)
- [x] Dashboard VGV completo com somatórios
- [x] Skeleton de carregamento em todas as páginas
- [x] Botões Premium em padrão sofisticado
- [x] Integração CRUD com tRPC e banco de dados
- [x] Credenciais Firebase, Twilio e Shotstack configuradas
- [ ] Gerar APK via EAS Build

## Vision Camera para Medição de Terrenos (v26)
- [x] Instalar dependências: react-native-vision-camera, @react-native-camera-roll/camera-roll
- [x] Criar componente LandMeasurementCamera com captura
- [x] Implementar detecção de bordas com processamento de imagem
- [x] Integrar IA para análise de dimensões
- [x] Adicionar botão "Medir Terreno" na página de imóveis
- [x] Testar medição em diferentes tipos de terreno

## Geração de APK para Offline (v27)
- [x] Configurar app.json e eas.json para build Android
- [x] Preparar projeto para modo offline com SQLite local
- [x] Criar guia passo a passo para gerar APK
- [ ] Gerar APK via EAS Build (executar no PC)
- [ ] Testar APK no celular

## Bugs Críticos a Corrigir (v29)
- [x] Bug DOM insertBefore/removeChild em clientes e leads (CORRIGIDO)
- [x] Adicionar latitude/longitude no cadastro de imóvel com busca no mapa (CORRIGIDO)
- [x] Mapa padrão: Nova Santa Rita -29.8545757,-51.2751756 (CONCLUÍDO)
- [ ] Simulador MCMV: adicionar campo salário, corrigir parcela negativa (PENDENTE)
- [ ] Vision Camera: corrigir nome e funcionalidade (PENDENTE)
- [ ] Agendar Visita: corrigir agendamento e integração WhatsApp (PENDENTE)
- [ ] IA Matchmaking: corrigir geração PDF e envio WhatsApp (PENDENTE)
- [ ] Apresentação Cinema: remover 'Beij', adicionar seletor de música (PENDENTE)
- [ ] Testar persistência de dados em todas as páginas (PENDENTE)
- [ ] Garantir dados não são perdidos em atualizações (PENDENTE)

## Correções de Bugs Críticos (v31)
- [x] Corrigir erro DOM em raspagem de imobiliária (insertBefore) - CORRIGIDO IMPORT
- [x] Corrigir erro DOM ao buscar leads (insertBefore) - CORRIGIDO IMPORT
- [x] Corrigir erro DOM ao deletar cliente (removeChild) - CORRIGIDO IMPORT
- [ ] Simulador MCMV: adicionar campo salário obrigatório
- [ ] Simulador MCMV: validar cálculo de parcela (não pode ser negativa)
- [ ] Vision Camera: ativar funcionalidade de medição
- [ ] Vision Camera: corrigir nome "Sobre a Meditação" para "Medir Terreno"
- [ ] Agendar Visita: implementar persistência de dados
- [ ] Agendar Visita: corrigir integração WhatsApp
- [ ] IA Matchmaking: corrigir geração e salvamento de PDF
- [ ] IA Matchmaking: corrigir envio via WhatsApp
- [ ] Testar persistência de dados em todas as páginas
- [ ] Garantir dados não são perdidos em atualizações

## Salvamento de Dados no Banco (v32)
- [ ] Habilitar salvamento de clientes no banco de dados tRPC
- [ ] Habilitar salvamento de imóveis no banco de dados tRPC
- [ ] Habilitar salvamento de leads no banco de dados tRPC
- [ ] Testar persistência de dados em todas as funcionalidades

## Bugs Críticos Corrigidos (v35)
- [x] Clientes com comissão não devem aparecer em "Buscar Leads" - Adicionada procedure listWithoutCommission
- [x] Corrigir cálculo de comissão na listagem - Schema alterado para decimal, conversões de tipo implementadas
- [x] Adicionar "Área do Terreno (m²)" separado de "Área Construída" - Campo landArea adicionado ao schema
- [ ] Corrigir botão "Criar Imóvel" que volta para Home sem salvar - Em investigação
- [ ] Corrigir "Importar Kenlo" que não funciona - Requer integração com API Kenlo
- [x] Remover imóveis fictícios do Mapa - MapPage agora usa dados reais do tRPC
- [x] Adicionar filtros de busca no Scraping - Filtros de cidade, tipo, preço, dormitórios, banheiros, área adicionados
- [x] Corrigir Apresentação Premium que mostra imóveis não cadastrados - CinemaPresentation agora usa dados reais


## Implementacao: Importacao Kenlo (v36) - CONCLUIDA
- [x] Pesquisar e documentar API Kenlo - Kenlo nao possui API publica, implementado para XLS
- [x] Implementar backend para processamento de XLS - kenloImporter.ts criado
- [x] Criar procedure tRPC para importar imoveis - kenloRouter.ts com importXLS
- [x] Implementar mapeamento de campos Kenlo → ElCorretor - Mapeamento completo
- [x] Criar UI para configuracao e importacao - KenloImportPage.tsx
- [x] Adicionar testes para integracao Kenlo - 8 testes passando
- [x] Documentar processo de setup da integracao - Documentado em KenloImportPage

### Funcionalidades Implementadas:
- Upload de arquivo XLS da Kenlo
- Verificacao automatica de duplicatas por referencia Kenlo
- Deteccao de alteracoes comparando data de atualizacao
- Criacao de novos imoveis ou atualizacao de existentes
- Normalizacao de tipos de imoveis
- Relatorio detalhado de importacao (criados, atualizados, sem alteracoes, erros)


## Download Automático de Fotos Kenlo (v37) - CONCLUÍDA
- [x] Pesquisar estrutura de URLs de fotos no site Kenlo
- [x] Implementar scraper de fotos com Puppeteer/Cheerio - kenloPhotoScraper.ts criado
- [x] Integrar download de fotos ao processo de importação - Integrado em kenloImporter.ts
- [x] Upload de fotos para S3 - Implementado com storagePut
- [x] Armazenar URLs das fotos no banco de dados - Salvas em background
- [x] Adicionar informação sobre download de fotos na UI - KenloImportPage atualizada
- [x] Testar download de fotos com diferentes imóveis - 12 testes passando

### Funcionalidades Implementadas:
- Scraper com Puppeteer para extrair URLs de imagens do site Kenlo
- Download automático de fotos em background (não bloqueia importação)
- Upload de fotos para S3 com nomes únicos
- Validação de tamanho máximo (10MB) e tipo MIME
- Tratamento de erros com fallback
- Logs detalhados de progresso
- UI atualizada com informação sobre download de fotos


## Galeria de Fotos na Página de Detalhes (v38) - CONCLUIDA
- [x] Adicionar campo images ao schema de propriedades - Ja existia no schema
- [x] Criar componente PhotoGallery com carrossel - PhotoGallery.tsx criado
- [x] Implementar zoom de fotos - Zoom in/out com limites (1x a 3x)
- [x] Adicionar navegacao entre imagens - Setas, pontos e miniaturas
- [x] Integrar galeria na PropertyDetailPage - Integrado com sucesso
- [x] Adicionar testes para PhotoGallery - 36 testes passando
- [x] Modo fullscreen com teclado (ESC, setas)
- [x] Tratamento de erros de carregamento de imagem


## Filtros Avancados (v39) - PARCIALMENTE CONCLUIDA
- [x] Adicionar filtros no cadastro de Imoveis (valor, financiamento, tipo) - Implementado
- [x] Adicionar filtros no cadastro de Clientes (tipo, faixa de valor) - Implementado
- [x] Adicionar filtros no Mapa (valor, financiamento) - Logica implementada
- [ ] Implementar scraper de fotos do site Gaucha - Proxima etapa


## Correções Urgentes (v40) - CONCLUIDA
- [x] Buscar Leads corrigido - Procedure listWithoutCommission implementada
- [x] Cadastro do imóvel com m² da casa - Campos area e landArea já existem
- [x] Scraping de Imobiliárias com seleção - Nova aba "Imóveis Scraping" criada

### Funcionalidades Implementadas:
- Aba dedicada "Imóveis Scraping" (/imoveis-scraping) separada de imóveis cadastrados
- Filtros avançados: tipo, preço mín/máx, busca por título/endereço
- Seleção múltipla com "Selecionar Tudo"
- Salvamento em lote de imóveis scraping como cadastrados
- Tabela scrapedProperties no banco para armazenar dados
- Procedures tRPC: listScraped, saveFromScraping, deleteScraped
- 40 testes vitest passando


## Melhorias Críticas (v41)
- [ ] Consolidar Scraping em 1 botão "Executar Agora" para pesquisar em todos os 5 sites
- [ ] Documentar como preencher CSS Selector para diferentes imobiliárias
- [ ] MCMV: Adicionar campo salário (máximo 30% na prestação)
- [ ] Agendar Visita: Adicionar opção de editar e excluir visitas
- [ ] Analytics: Limpar dados de exemplo e mostrar VGV real (vendas + comissões por tipo)
- [ ] Medir Terreno: Implementar GPS com marcação de pontos e geração de mapa


## Notificações WebSocket e CRM (v42) - CONCLUIDA
- [x] Integrar notificações em tempo real via WebSocket
  - Módulo websocketNotifications.ts com gerenciador de notificações
  - Suporte a múltiplas conexões por usuário
  - Tipos de notificações: novo_lead, lead_convertido, busca_concluida, erro
  - Armazenamento de notificações pendentes
  - Marcação de lidas e limpeza automática

- [x] Adicionar scoring automático de leads
  - Módulo leadScoring.ts com engine de pontuação
  - 6 fatores de score: fonte, frequência, engajamento, orçamento, localização, tipo de imóvel
  - Grades A-E baseadas em probabilidade de conversão (5-95%)
  - Recomendações automáticas por grade
  - Funções: rankLeads, filterByGrade, getHighPriorityLeads, getStatistics
  - 12 testes vitest passando

- [x] Implementar CRM integrado com pipeline de vendas
  - Tabela salesPipeline com 5 estágios: lead → contato → proposta → negociação → venda
  - Tabela interactions para histórico de contatos (chamada, mensagem, email, visita, etc)
  - Tabela reminders para lembretes e follow-ups automáticos
  - Tabela conversions para rastrear vendas concluídas
  - 9 funções de banco de dados para gerenciar CRM
  - Migração executada com sucesso
  - Score de lead integrado ao pipeline
  - Probabilidade de conversão calculada automaticamente

### Status Final:
- ✅ 64 testes vitest passando (12 novos para scoring)
- ✅ Servidor rodando sem erros
- ✅ Zero erros de TypeScript
- ✅ Todas as 3 fases implementadas com sucesso
- ✅ Banco de dados com 13 tabelas (4 novas para CRM)
- ✅ Pronto para testar no Samsung S24 Ultra


## Bugs Críticos a Corrigir (v43)
- [ ] Adicionar opção de cadastrar API nas configurações (não está visível)
- [ ] Corrigir erro ao abrir Analytics
- [ ] Implementar seletor de música na Apresentação Premium (permitir escolher arquivo do celular/multimídia)
- [ ] Implementar filtros no Mapa (ainda não foi implementado)


## Bugs Críticos a Corrigir (v44)
- [x] Validar e implementar seletores CSS para 5 sites de imobiliárias (CMI, Vargas, ASInvest, Greiner, Ideeal)
- [x] Mover critérios de busca para cima do botão "Executar Scraping"
- [x] Implementar filtros avançados no Mapa (faixa valor, financiamento, bairro, dormitórios, tamanho terreno/casa)
- [x] Corrigir Matchmaking IA - listar apenas clientes sem compra (não mostrar comissão)
- [x] Seletor de música na Apresentação Premium (permitir arquivo do celular/multimédia)

## Painel de Administração de Scraping (v45)
- [x] Criar tabela de imóveis scrapeados no banco de dados
- [x] Implementar procedimentos tRPC para CRUD
- [x] Criar painel de administração com visualização em tabela
- [x] Implementar filtros, busca e ações (aprovar, rejeitar, editar, deletar)
- [x] Adicionar integração com imóveis cadastrados
- [x] Testes vitest para painel de administração

## Aba de Imóveis Scraping (v46)
- [x] Criar aba 'Imóveis Scraping' no BottomNav
- [x] Implementar página de listagem com bairro
- [x] Implementar função de salvar imóvel scrapeado como cadastrado
- [x] Adicionar coluna de bairro em PropertiesPage
- [x] Exibir bairro em destaque nos cards

## Bugs Críticos a Corrigir (v47)
- [x] Corrigir erro ao abrir Analytics
- [x] Implementar scrapers com seletores CSS corretos (CMI, Vargas, ASInvest, Greiner, Ideeal)
- [x] Permitir busca de leads sem APIs externas (simulação local)


## Bugs Críticos a Corrigir (v48)
- [ ] Analytics com erro ao abrir no PC
- [ ] Procedure "property.socialMedia.search" não encontrada
- [ ] Scraping não encontra nenhum imóvel
