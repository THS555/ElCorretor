import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { PremiumButton, PremiumButtonGrid, PremiumCard } from '@/components/PremiumButton';
import { PropertyCard } from '@/components/PropertyCard';
import { 
  MapPin, TrendingUp, Users, Home as HomeIcon, 
  Plus, Map, UserPlus, Search, DollarSign, BarChart3,
  Calendar, Video, Eye, Navigation, Compass, Box,
  Wifi, Brain, Settings, Film, Palette, FolderOpen, Ruler,
  Edit3, X, Check, GripVertical
} from 'lucide-react';
import { useLocation } from 'wouter';
import { PropertySkeletonList } from '@/components/PropertySkeleton';
import { trpc } from '@/lib/trpc';

/**
 * Design: Dark Mode Luxuoso Premium
 * - Ações Rápidas no topo (primeira coisa a ser vista)
 * - Botões em coluna única para melhor distribuição
 * - Opção de personalizar ações rápidas
 * - Ordem: Ações Rápidas → Ferramentas → Apresentações → RA → Cards grandes
 */

interface QuickAction {
  id: string;
  label: string;
  icon: any;
  route: string;
  variant: 'accent' | 'primary' | 'secondary';
  enabled: boolean;
}

const defaultQuickActions: QuickAction[] = [
  { id: 'novo-imovel', label: 'Novo Imóvel', icon: Plus, route: '/imoveis', variant: 'accent', enabled: true },
  { id: 'ver-mapa', label: 'Ver Mapa', icon: Map, route: '/mapa', variant: 'primary', enabled: true },
  { id: 'clientes', label: 'Clientes', icon: Users, route: '/clientes', variant: 'primary', enabled: true },
  { id: 'buscar-leads', label: 'Buscar Leads', icon: UserPlus, route: '/leads', variant: 'primary', enabled: true },
  { id: 'financiamento', label: 'Financiamento', icon: DollarSign, route: '/financiamento', variant: 'accent', enabled: true },
  { id: 'medir-terreno', label: 'Medir Terreno', icon: Ruler, route: '/measure-land-gps', variant: 'accent', enabled: true },
];

const allAvailableActions: QuickAction[] = [
  { id: 'novo-imovel', label: 'Novo Imóvel', icon: Plus, route: '/imoveis', variant: 'accent', enabled: false },
  { id: 'ver-mapa', label: 'Ver Mapa', icon: Map, route: '/mapa', variant: 'primary', enabled: false },
  { id: 'clientes', label: 'Clientes', icon: Users, route: '/clientes', variant: 'primary', enabled: false },
  { id: 'buscar-leads', label: 'Buscar Leads', icon: UserPlus, route: '/leads', variant: 'primary', enabled: false },
  { id: 'financiamento', label: 'Financiamento', icon: DollarSign, route: '/financiamento', variant: 'accent', enabled: false },
  { id: 'medir-terreno', label: 'Medir Terreno', icon: Ruler, route: '/measure-land-gps', variant: 'accent', enabled: false },
  { id: 'scraping', label: 'Scraping', icon: Search, route: '/scraping', variant: 'secondary', enabled: false },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics', variant: 'secondary', enabled: false },
  { id: 'agendar-visita', label: 'Agendar Visita', icon: Calendar, route: '/schedule-visit', variant: 'secondary', enabled: false },
  { id: 'matchmaking', label: 'Matchmaking IA', icon: Brain, route: '/predictive', variant: 'secondary', enabled: false },
  { id: 'apresentacao', label: 'Apresentação Premium', icon: Video, route: '/premium-automotive', variant: 'primary', enabled: false },
  { id: 'exportar-videos', label: 'Exportar Vídeos', icon: Film, route: '/video-export', variant: 'primary', enabled: false },
  { id: 'ar-viewer', label: 'AR Viewer', icon: Eye, route: '/ar-viewer', variant: 'primary', enabled: false },
  { id: 'tour-virtual', label: 'Tour Virtual', icon: Compass, route: '/ar-virtual-tour', variant: 'secondary', enabled: false },
  { id: 'config', label: 'Configurações', icon: Settings, route: '/config', variant: 'secondary', enabled: false },
  { id: 'dashboard-vgv', label: 'Dashboard VGV', icon: TrendingUp, route: '/dashboard-vgv', variant: 'accent', enabled: false },
];

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: propertiesData, isLoading: isLoadingProperties } = trpc.property.list.useQuery({});
  const [isEditingQuickActions, setIsEditingQuickActions] = useState(false);
  const [quickActions, setQuickActions] = useState<QuickAction[]>(() => {
    const saved = localStorage.getItem('elcorretor_quick_actions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Restaurar os ícones que não são serializáveis
        return parsed.map((action: any) => {
          const original = allAvailableActions.find(a => a.id === action.id);
          return { ...action, icon: original?.icon || Plus };
        });
      } catch {
        return defaultQuickActions;
      }
    }
    return defaultQuickActions;
  });

  useEffect(() => {
    // Salvar apenas os dados serializáveis
    const toSave = quickActions.map(({ icon, ...rest }) => rest);
    localStorage.setItem('elcorretor_quick_actions', JSON.stringify(toSave));
  }, [quickActions]);

  const toggleAction = (actionId: string) => {
    setQuickActions(prev => {
      const existing = prev.find(a => a.id === actionId);
      if (existing) {
        // Remover se já existe
        return prev.filter(a => a.id !== actionId);
      } else {
        // Adicionar se não existe
        const toAdd = allAvailableActions.find(a => a.id === actionId);
        if (toAdd) {
          return [...prev, { ...toAdd, enabled: true }];
        }
        return prev;
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-montserrat font-bold text-foreground">ElCorretor</h1>
          <p className="text-muted-foreground font-roboto">Faça login para continuar</p>
          <PremiumButton
            onClick={() => window.location.href = getLoginUrl()}
            variant="accent"
            size="lg"
          >
            Fazer Login
          </PremiumButton>
        </div>
      </div>
    );
  }

// Usar dados do banco ou fallback para mock
  const recentProperties = propertiesData?.slice(0, 3).map(p => ({
    id: String(p.id),
    title: p.title,
    type: (p.type || 'casa') as 'casa' | 'terreno' | 'apartamento' | 'sitio' | 'area',
    price: p.price || 0,
    location: `${p.neighborhood || ''} - ${p.city}`,
    bedrooms: p.bedrooms || undefined,
    bathrooms: p.bathrooms || undefined,
    area: p.area || undefined,
  })) || [];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 space-y-2">
          <h1 className="text-3xl font-montserrat font-bold text-foreground">ElCorretor</h1>
          <p className="text-sm text-muted-foreground">Bem-vindo de volta! 👋</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-8">
        
        {/* AÇÕES RÁPIDAS - PRIMEIRO (no topo) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-montserrat font-bold text-foreground">Ações Rápidas</h2>
            <button
              onClick={() => setIsEditingQuickActions(!isEditingQuickActions)}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
            >
              {isEditingQuickActions ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Edit3 className="h-4 w-4 text-slate-400" />
              )}
            </button>
          </div>

          {/* Modal de edição de ações rápidas */}
          {isEditingQuickActions && (
            <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-3 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <p className="text-sm text-slate-400">Selecione as ações que deseja exibir:</p>
              <div className="grid grid-cols-2 gap-2">
                {allAvailableActions.map((action) => {
                  const isSelected = quickActions.some(a => a.id === action.id);
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => toggleAction(action.id)}
                      className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
                        isSelected 
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <Icon size={16} />
                      <span className="text-sm truncate">{action.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Botões em coluna única */}
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <PremiumButton 
                  key={action.id}
                  onClick={() => navigate(action.route)} 
                  icon={Icon} 
                  variant={action.variant}
                  fullWidth
                  size="lg"
                >
                  {action.label}
                </PremiumButton>
              );
            })}
          </div>
        </div>

        {/* FERRAMENTAS */}
        <div className="space-y-4">
          <h3 className="text-sm font-montserrat font-semibold text-slate-400">Ferramentas</h3>
          <div className="space-y-3">
            <PremiumButton onClick={() => navigate('/scraping')} icon={Search} variant="secondary" fullWidth>
              Scraping
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/analytics')} icon={BarChart3} variant="secondary" fullWidth>
              Analytics
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/schedule-visit')} icon={Calendar} variant="secondary" fullWidth>
              Agendar Visita
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/predictive')} icon={Brain} variant="secondary" fullWidth>
              Matchmaking IA
            </PremiumButton>
          </div>
        </div>

        {/* APRESENTAÇÕES */}
        <div className="space-y-4">
          <h3 className="text-sm font-montserrat font-semibold text-slate-400">Apresentações</h3>
          <div className="space-y-3">
            <PremiumButton onClick={() => navigate('/premium-automotive')} icon={Video} variant="primary" fullWidth>
              Apresentação Premium
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/video-export')} icon={Film} variant="primary" fullWidth>
              Exportar Vídeos
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/video-templates')} icon={Palette} variant="secondary" fullWidth>
              Templates Vídeo
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/video-files')} icon={FolderOpen} variant="secondary" fullWidth>
              Arquivos Vídeo
            </PremiumButton>
          </div>
        </div>

        {/* REALIDADE AUMENTADA */}
        <div className="space-y-4">
          <h3 className="text-sm font-montserrat font-semibold text-slate-400">Realidade Aumentada</h3>
          <div className="space-y-3">
            <PremiumButton onClick={() => navigate('/ar-viewer')} icon={Eye} variant="primary" fullWidth>
              AR Viewer
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/map-ar')} icon={Navigation} variant="primary" fullWidth>
              Mapa + AR
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/ar-virtual-tour')} icon={Compass} variant="secondary" fullWidth>
              Tour Virtual
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/sketchup')} icon={Box} variant="secondary" fullWidth>
              SketchUp 3D
            </PremiumButton>
          </div>
        </div>

        {/* SISTEMA */}
        <div className="space-y-4">
          <h3 className="text-sm font-montserrat font-semibold text-slate-400">Sistema</h3>
          <div className="space-y-3">
            <PremiumButton onClick={() => navigate('/offline-settings')} icon={Wifi} variant="secondary" fullWidth>
              Modo Offline
            </PremiumButton>
            <PremiumButton onClick={() => navigate('/config')} icon={Settings} variant="secondary" fullWidth>
              Configurações
            </PremiumButton>
          </div>
        </div>

        {/* Recent Properties */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-montserrat font-bold text-foreground">Imóveis Recentes</h2>
            <button
              onClick={() => navigate('/imoveis')}
              className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors font-roboto font-medium"
            >
              Ver todos →
            </button>
          </div>
          {isLoadingProperties ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-400 animate-pulse">Carregando imóveis...</p>
              <PropertySkeletonList count={3} />
            </div>
          ) : recentProperties.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {recentProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  {...property}
                  onClick={() => navigate(`/imovel/${property.id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 text-center shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <HomeIcon size={48} className="mx-auto text-slate-600 mb-4" />
              <p className="text-slate-400">Nenhum imóvel cadastrado</p>
              <PremiumButton onClick={() => navigate('/imoveis')} icon={Plus} variant="accent" className="mt-4">
                Cadastrar Imóvel
              </PremiumButton>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <p className="text-sm font-montserrat font-bold text-emerald-400">💡 Dica</p>
          <p className="text-sm text-slate-300 font-roboto">
            Sincronize seus imóveis do Kenlo para ter acesso offline a todas as informações. Vá para Configurações &gt; Importar Dados.
          </p>
        </div>
      </div>
    </div>
  );
}
