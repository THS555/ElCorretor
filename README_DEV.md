# ElCorretor - Guia de Desenvolvimento

## 🛠️ Configuração do Ambiente

### Pré-requisitos
- Node.js 18+ (recomendado 20+)
- npm ou pnpm
- Git (opcional)

### Instalação

```bash
# Clone ou extraia o projeto
cd elcorretor-app

# Instale as dependências
npm install
# ou
pnpm install
```

---

## 🚀 Desenvolvimento Local

### Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
# ou
pnpm dev
```

O app estará disponível em `http://localhost:5173`

### Verificar Tipos TypeScript

```bash
npm run check
# ou
pnpm check
```

### Build para Produção

```bash
npm run build
# ou
pnpm build
```

---

## 📁 Estrutura do Projeto

```
elcorretor-app/
├── client/
│   ├── public/              # Arquivos estáticos
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   │   ├── BottomNav.tsx
│   │   │   ├── PropertyCard.tsx
│   │   │   ├── Map.tsx
│   │   │   └── ui/          # Componentes shadcn/ui
│   │   ├── pages/           # Páginas/Telas
│   │   │   ├── Home.tsx
│   │   │   ├── MapPage.tsx
│   │   │   ├── PropertiesPage.tsx
│   │   │   ├── PropertyDetailPage.tsx
│   │   │   ├── ClientsPage.tsx
│   │   │   ├── FinancingPage.tsx
│   │   │   ├── ConfigPage.tsx
│   │   │   └── NotFound.tsx
│   │   ├── contexts/        # React Contexts
│   │   ├── hooks/           # Custom Hooks
│   │   ├── lib/             # Utilidades
│   │   ├── App.tsx          # Componente raiz
│   │   ├── main.tsx         # Entrada React
│   │   └── index.css        # Estilos globais
│   └── index.html
├── server/                  # Servidor Express (placeholder)
├── shared/                  # Código compartilhado (placeholder)
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.ts
```

---

## 🎨 Sistema de Design

### Cores (Dark Mode Luxuoso)

```css
/* Primária - Esmeralda */
--primary: oklch(0.55 0.15 155);
--primary-foreground: oklch(0.98 0.01 155);

/* Secundária - Coral */
--accent: oklch(0.62 0.20 30);
--accent-foreground: oklch(0.98 0.01 30);

/* Fundo */
--background: oklch(0.12 0.01 280);  /* Preto profundo */
--foreground: oklch(0.90 0.01 280);  /* Branco quase puro */

/* Cards */
--card: oklch(0.18 0.01 280);
--card-foreground: oklch(0.90 0.01 280);
```

### Tipografia

```css
/* Montserrat para títulos */
.font-montserrat {
  font-family: 'Montserrat', sans-serif;
}

/* Roboto para corpo */
.font-roboto {
  font-family: 'Roboto', sans-serif;
}
```

### Componentes Especiais

```tsx
// Glassmorphism Card
<div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4">
  {/* conteúdo */}
</div>

// Botão Primário
<Button className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold">
  Ação
</Button>

// Transição Suave
className="transition-all duration-300 hover:border-primary/50"
```

---

## 📱 Componentes Principais

### BottomNav
Navegação inferior com 5 abas (Home, Mapa, Imóveis, Clientes, Config)

```tsx
import { BottomNav } from '@/components/BottomNav';

// Adicione ao App.tsx
<BottomNav />
```

### PropertyCard
Card de imóvel com imagem, tipo, preço e características

```tsx
import { PropertyCard } from '@/components/PropertyCard';

<PropertyCard
  id="1"
  title="Casa Moderna"
  type="casa"
  price={450000}
  location="Nova Santa Rita"
  bedrooms={3}
  bathrooms={2}
  area={180}
  onClick={() => navigate('/imovel/1')}
/>
```

### Map
Integração com Google Maps (via proxy Manus)

```tsx
import { MapView } from '@/components/Map';

<MapView
  onMapReady={(map) => {
    // Usar Google Maps API aqui
  }}
/>
```

---

## 🔄 Fluxo de Dados

### Estado Local
- Usa React `useState` para estado de componentes
- Contextos para estado global (ThemeProvider)

### Dados Offline
- Atualmente usa mock data
- Para integração real com Kenlo:
  1. Parse do arquivo .xls
  2. Armazenamento em IndexedDB ou SQLite
  3. Sincronização automática

### Simulador MCMV
```tsx
// Cálculo de parcela
const monthlyRate = annualRate / 12;
const monthlyPayment = loanAmount * 
  (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
  (Math.pow(1 + monthlyRate, months) - 1);
```

---

## 🧪 Testes

Atualmente não há testes automatizados. Para adicionar:

```bash
npm install --save-dev vitest @testing-library/react
```

---

## 📦 Build para APK

### Opção 1: Expo (Recomendado)

```bash
# Instalar Expo CLI
npm install -g expo-cli

# Inicializar Expo
expo init

# Build para Android
expo build:android

# Ou com EAS
eas build --platform android
```

### Opção 2: React Native CLI

```bash
# Instalar React Native CLI
npm install -g react-native-cli

# Build APK
cd android
./gradlew assembleRelease
```

### Opção 3: Usar Serviço Online
- Appcenter (Microsoft)
- Codemagic
- Bitrise

---

## 🔐 Variáveis de Ambiente

Crie um arquivo `.env.local`:

```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_MAPS_KEY=sua_chave_aqui
```

---

## 📝 Padrões de Código

### Componentes Funcionais
Sempre use componentes funcionais com hooks:

```tsx
export default function MyComponent() {
  const [state, setState] = useState(initialValue);
  
  return (
    <div className="...">
      {/* JSX */}
    </div>
  );
}
```

### Tipagem TypeScript
Sempre tipifique props e estado:

```tsx
interface MyComponentProps {
  title: string;
  count: number;
  onClick: () => void;
}

export function MyComponent({ title, count, onClick }: MyComponentProps) {
  // ...
}
```

### Tailwind Classes
Use classes Tailwind, evite CSS customizado:

```tsx
// ✅ Bom
<div className="rounded-xl bg-card p-4 text-foreground">

// ❌ Evite
<div style={{ borderRadius: '12px', backgroundColor: '#...' }}>
```

---

## 🐛 Debugging

### Console
```tsx
console.log('Debug:', value);
```

### React DevTools
Instale a extensão do navegador para inspecionar componentes

### Vite DevTools
Automático no desenvolvimento

---

## 🚀 Deploy

### Manus Platform
O app está pronto para deploy na plataforma Manus:

1. Crie um checkpoint
2. Clique em "Publish" no Management UI
3. Escolha domínio customizado (opcional)
4. Deploy automático

---

## 📚 Recursos Úteis

- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Wouter Router](https://github.com/molefrog/wouter)
- [Lucide Icons](https://lucide.dev)

---

## 🤝 Contribuindo

Para adicionar novas funcionalidades:

1. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
2. Faça commits descritivos
3. Envie um pull request

---

## 📄 Licença

MIT License - Veja LICENSE para detalhes

---

**Última atualização:** Fevereiro 2026
