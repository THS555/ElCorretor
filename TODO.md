# ElCorretor - TODO List

## Recomendações Sugeridas
- [ ] Integração WhatsApp API - Enviar mensagens automáticas quando IA detectar leads com alta probabilidade
- [ ] Câmera para Medição de Terrenos - Usar vision-camera para medir áreas
- [ ] Dashboard de Metas e Comissões - Visualizar metas, comissões e projeção de renda

## Correções Críticas - Gestão de Clientes
- [x] Implementar CRUD completo de clientes (Create, Read, Update, Delete)
- [x] Adicionar campo "Origem do Cliente" (Facebook, Instagram, Website, Referência, etc)
- [x] Adicionar campos de financiamento: valor a financiar, valor aprovado, FGTS, subsídio, parcelas
- [x] Adicionar campo "Modalidade": Imóvel pronto, Aquisição terreno + construção, Apenas terreno
- [x] Criar página de edição de clientes
- [x] Criar página de exclusão de clientes com confirmação

## Correções Críticas - Mapa e Filtros
- [ ] Adicionar filtro por VALOR no mapa
- [ ] Adicionar filtro por TAMANHO no mapa
- [ ] Adicionar filtro por BAIRRO no mapa
- [ ] Adicionar filtro por ACEITA FINANCIAMENTO no mapa
- [ ] Integrar filtros com backend tRPC

## Correções Críticas - Gestão de Imóveis
- [x] Implementar CRUD completo de imóveis (Create, Read, Update, Delete)
- [x] Adicionar flag "Aceita Financiamento" no cadastro
- [x] Adicionar campos Latitude e Longitude
- [ ] Implementar busca de localização no mapa (Google Maps)
- [x] Criar página de edição de imóveis
- [x] Criar página de exclusão de imóveis com confirmação

## Correções Críticas - Financiamento MCMV
- [ ] Implementar 4 faixas de MCMV (Faixa 1, 2, 3, 4)
- [ ] Adicionar cálculo de subsídio (80% do valor de financiamento)
- [ ] Adicionar validações por faixa de renda
- [ ] Adicionar cálculo de parcelas conforme regras MCMV
- [ ] Criar simulador com regras corretas

## Correções Críticas - Layout
- [x] Reorganizar ScheduleVisitPage: telefone e email em coluna única (um embaixo do outro)

## APIs e Dependências
- [x] Twilio (WhatsApp API) instalado
- [ ] Vision Camera - Pendente (será usado para medição de terrenos)
- [x] Google Maps já integrado
- [ ] Instalar bibliotecas faltantes se necessário

## Banco de Dados
- [x] Atualizar schema com campos de clientes (origem, financiamento, modalidade)
- [x] Atualizar schema com campos de imóveis (financiamento, lat, lng)
- [x] Criar migrations para novos campos
- [x] Verificar relações entre tabelas

## Testes
- [ ] Testar CRUD de clientes
- [ ] Testar CRUD de imóveis
- [ ] Testar filtros do mapa
- [ ] Testar simulador MCMV com 4 faixas
- [ ] Testar agendamento de visitas


## Correções Críticas v17.1 (Novas)

### Simulador MCMV - Correções Urgentes
- [x] Corrigir prazo máximo para 420 meses
- [x] Corrigir taxas de juros (começar em 4.5% ao ano)
- [x] Adicionar campo de subsídio
- [x] Adicionar campo de renda do cliente
- [x] Adicionar opção de incluir dependentes/participantes
- [x] Seguir regras do simulador Caixa

### Imóveis - Botões Faltantes
- [ ] Adicionar botão incluir imóvel na página de listagem
- [ ] Adicionar botão editar imóvel visível
- [ ] Adicionar botão excluir imóvel visível

### Clientes - Correções
- [ ] Corrigir inclusão de novo cliente (não está funcionando)
- [ ] Adicionar visualização de cadastro do cliente
- [ ] Adicionar botão editar cliente visível
- [ ] Adicionar botão excluir cliente visível

## Novas Funcionalidades v17.1

### Templates de Apresentação
- [x] Criar template Luxo
- [x] Criar template Minimalista
- [x] Criar template Corporativo

### Integração Shotstack
- [x] Integrar API Shotstack para renderização real de vídeos

### Gerenciamento de Arquivos
- [x] Sistema de gerenciamento de vídeos exportados
- [x] Opção para renomear vídeos
- [x] Opção para organizar vídeos em pastas

### APK Final
- [ ] Gerar APK com EAS Build
- [ ] Testar no Samsung S24 Ultra

## Correções v18.1 (Novas)

### Nome e Duplicatas
- [ ] Trocar nome do app para "ElCorretor"
- [ ] Remover botões duplicados (Cinema, Premium Automotivo, Apresentação Cinema)
- [ ] Verificar e remover itens repetidos/desnecessários

### Filtros do Mapa
- [ ] Adicionar filtro por VALOR no mapa
- [ ] Adicionar filtro por TAMANHO no mapa
- [ ] Adicionar filtro por BAIRRO no mapa
- [ ] Adicionar filtro por ACEITA FINANCIAMENTO no mapa
- [ ] Integrar filtros com backend tRPC

### WhatsApp Automático
- [ ] Enviar mensagens automáticas quando IA detectar leads de alta probabilidade

### Câmera para Medição
- [ ] Implementar Vision Camera para medir áreas de terrenos

### Dashboard de Metas
- [ ] Visualizar metas, comissões e projeção de renda

### CRUD Imóveis
- [ ] Adicionar botão incluir imóvel na página de listagem
- [ ] Adicionar botão editar imóvel visível
- [ ] Adicionar botão excluir imóvel visível

### CRUD Clientes
- [ ] Corrigir inclusão de novo cliente
- [ ] Adicionar visualização de cadastro do cliente
- [ ] Adicionar botão editar cliente visível
- [ ] Adicionar botão excluir cliente visível
