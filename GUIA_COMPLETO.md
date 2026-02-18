# ElCorretor - Guia Completo de Uso

## 📱 Visão Geral

**ElCorretor** é um aplicativo profissional para corretores de imóveis, desenvolvido com as seguintes características:

- **Design Dark Mode Luxuoso** com paleta Esmeralda + Coral
- **100% Offline** - funciona sem internet após primeira sincronização
- **Simulador MCMV** integrado com cálculos em tempo real
- **Mapa Interativo** com localização de imóveis
- **Gestão de Clientes** com histórico de contatos
- **Performance Otimizada** para Samsung S24 Ultra e dispositivos similares

---

## 🎨 Design & Identidade Visual

### Paleta de Cores
- **Primária (Esmeralda):** `oklch(0.55 0.15 155)` - Cor principal, ações e destaques
- **Secundária (Coral):** `oklch(0.62 0.20 30)` - Alertas e CTAs importantes
- **Fundo:** `oklch(0.12 0.01 280)` - Preto profundo para dark mode
- **Texto:** `oklch(0.90 0.01 280)` - Branco quase puro para contraste

### Tipografia
- **Títulos:** Montserrat Bold 28-32px
- **Seções:** Montserrat SemiBold 18-20px
- **Corpo:** Roboto Regular 14-16px
- **Pequeno:** Roboto Regular 12px

### Componentes Especiais
- **Glassmorphism:** Cards com `backdrop-blur-md` e `bg-white/10`
- **Sombras:** `shadow-lg shadow-primary/20` para efeito de profundidade
- **Transições:** 200-300ms com `ease-out`

---

## 📋 Funcionalidades Principais

### 1. Home (Tela Inicial)
Resumo do dia com:
- Estatísticas rápidas (imóveis ativos, clientes, visualizações)
- Ações rápidas (novo imóvel, ver mapa, clientes)
- Imóveis recentes
- Dica de sincronização

**Acesso:** Ícone Home na barra inferior

### 2. Mapa Interativo
- Visualização de imóveis em tempo real
- Filtros por tipo (casa, terreno, apartamento, etc)
- Cores diferentes para cada tipo de imóvel
- Clique para ver detalhes
- Funciona offline com cache automático

**Acesso:** Ícone MapPin na barra inferior

### 3. Listagem de Imóveis
- Grid responsivo com cards de imóveis
- Busca por título ou localização
- Filtros por tipo de imóvel
- Informações: quartos, banheiros, área, preço
- Clique para ver detalhes completos

**Acesso:** Ícone Building2 na barra inferior

### 4. Detalhes do Imóvel
- Carrossel de imagens
- Informações completas
- Características do imóvel
- Dados do agente imobiliário
- Botões: WhatsApp, Compartilhar, Favoritar

**Acesso:** Clique em um imóvel na listagem

### 5. Simulador MCMV
Financiamento 100% offline com:
- Cálculo de parcelas mensais
- Simulação com diferentes prazos
- Taxa fixa de 7% ao ano
- Entrada mínima de 5%
- Histórico de simulações
- Informações sobre regras MCMV

**Acesso:** Ícone Calculator na Home ou "Financiamento" na barra inferior

### 6. Gestão de Clientes
- Lista de clientes com contatos
- Busca por nome, telefone ou email
- Interesses do cliente
- Último contato registrado
- Botões diretos: ligar, enviar email

**Acesso:** Ícone Users na barra inferior

### 7. Configurações
- Importar dados do Kenlo
- Sincronizar para offline
- Notificações
- Segurança
- Informações do app
- Limpar cache / Resetar

**Acesso:** Ícone Settings na barra inferior

---

## 🔄 Integração com Kenlo (Arquivo .xls)

### Estrutura de Dados Esperada

O arquivo `Kenlo imp.xls` deve conter as seguintes colunas:

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| Status | Text | Ativo/Inativo |
| Referência | Text | ID único do imóvel |
| Tipo | Text | Casa, Terreno, Apartamento, etc |
| Finalidade | Text | Venda/Locação |
| Endereço | Text | Rua e número |
| Compl. | Text | Complemento |
| Bairro | Text | Bairro |
| Cidade | Text | Cidade |
| R$ Venda | Number | Preço de venda |
| R$ Locação | Number | Preço de locação |
| Dormitórios | Number | Quantidade de quartos |
| Suítes | Number | Quantidade de suítes |
| Vagas | Number | Vagas de garagem |
| Área total | Number | Área total em m² |
| Fotos | Text | URL das fotos (separadas por vírgula) |

### Como Importar

1. Vá para **Configurações** (ícone engrenagem)
2. Clique em **Importar Kenlo**
3. Selecione o arquivo `Kenlo imp.xls`
4. O app processará e salvará os dados localmente
5. Dados estarão disponíveis offline imediatamente

### Mapeamento de Tipos

O app reconhece automaticamente os seguintes tipos:
- `casa` → Casa (Azul)
- `terreno` → Terreno (Laranja)
- `apartamento` → Apartamento (Verde)
- `area` → Área (Roxo)
- `sitio` → Sítio (Verde Escuro)
- `chacara` → Chácara (Teal)

---

## 📲 Instalação no Samsung S24 Ultra

### Pré-requisitos
- Android 13+
- Mínimo 200MB de espaço livre
- Conexão com internet (apenas para primeira sincronização)

### Passos de Instalação

1. **Obter o APK**
   - Você receberá um arquivo `elcorretor-app.apk`
   - Salve em uma pasta acessível do seu telefone

2. **Habilitar Instalação de Fontes Desconhecidas**
   - Vá para Configurações > Segurança
   - Ative "Instalar apps de fontes desconhecidas"
   - Selecione o navegador ou gerenciador de arquivos

3. **Instalar o APK**
   - Abra o gerenciador de arquivos
   - Localize o arquivo `elcorretor-app.apk`
   - Toque para instalar
   - Aguarde a conclusão

4. **Primeira Execução**
   - Abra o app ElCorretor
   - Conceda permissões solicitadas (localização, câmera, armazenamento)
   - Sincronize seus dados do Kenlo em Configurações

---

## 🚀 Uso Diário

### Fluxo Típico de Um Dia

**Manhã:**
1. Abra o app e veja a Home
2. Verifique estatísticas do dia
3. Sincronize novos dados do Kenlo (se houver)

**Durante o Dia:**
1. Use o **Mapa** para localizar imóveis próximos
2. Consulte **Imóveis** para buscar por critérios específicos
3. Compartilhe detalhes via **WhatsApp** ou **Email**
4. Registre novos **Clientes** com seus interesses

**Simulações:**
1. Use o **Simulador MCMV** para calcular financiamentos
2. Compartilhe simulações com clientes
3. Histórico fica salvo para referência futura

**Encerramento:**
1. Revise **Clientes** para próximos contatos
2. Atualize configurações se necessário

---

## ⚙️ Configurações Importantes

### Sincronização Offline

1. Vá para **Configurações**
2. Clique em **Sincronizar Offline**
3. O app baixará:
   - Todos os imóveis
   - Mapa e dados de localização
   - Informações de clientes
   - Histórico de simulações

**Tempo estimado:** 2-5 minutos (depende da quantidade de dados)

### Notificações

Ative notificações para:
- Novos clientes
- Atualizações de imóveis
- Lembretes de contato

### Segurança

Recomendado:
- Ativar autenticação por senha
- Usar biometria (impressão digital) se disponível
- Fazer backup regular de dados

---

## 🔧 Troubleshooting

### O app não carrega o mapa
- Verifique conexão com internet
- Conceda permissão de localização
- Limpe cache em Configurações > Limpar Cache

### Dados não sincronizam
- Verifique se o arquivo Kenlo está no formato correto
- Tente novamente em Configurações > Sincronizar Offline
- Verifique espaço disponível no telefone

### App lento
- Limpe cache: Configurações > Limpar Cache
- Reduza quantidade de imagens no carrossel
- Reinicie o app

### Permissões não concedidas
- Vá para Configurações do Android > Aplicativos > ElCorretor
- Conceda permissões manualmente
- Reinicie o app

---

## 📊 Dicas de Uso

### Maximizar Eficiência

1. **Use Filtros do Mapa** para focar em tipos específicos
2. **Salve Favoritos** para acesso rápido
3. **Registre Clientes** com interesses detalhados
4. **Use Simulador** antes de apresentar opções de financiamento
5. **Compartilhe via WhatsApp** para acompanhamento rápido

### Melhorar Conversão

1. Sempre tenha **detalhes do imóvel** atualizados
2. Use **fotos de alta qualidade**
3. Mantenha **dados de contato** corretos
4. Registre **histórico de contatos** com clientes
5. Acompanhe **simulações** que foram enviadas

---

## 🔐 Privacidade & Segurança

- Todos os dados são armazenados **localmente** no seu telefone
- **Nenhum dado** é enviado para servidores externos
- Você controla completamente suas informações
- Backup recomendado regularmente

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Consulte este guia
2. Verifique a seção Troubleshooting
3. Contate o desenvolvedor

---

## 🎯 Próximas Melhorias Planejadas

- Integração direta com site da Gaucha Imobiliária
- Realidade Aumentada para visualização de imóveis
- IA para recomendação de imóveis por perfil de cliente
- Análise de sentimento em conversas com clientes
- Tour virtual com fotos 360°
- Clonagem de voz para follow-up automático

---

## 📝 Versão

**ElCorretor v1.0.0**
- Lançamento: Fevereiro 2026
- Plataforma: Android 13+
- Tamanho: ~50MB
- Tema: Dark Mode Luxuoso (Esmeralda + Coral)

---

**Desenvolvido com ❤️ para corretores profissionais.**
