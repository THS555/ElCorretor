import { Home, MapPin, Building2, Users, Settings, Download } from 'lucide-react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  { label: 'Home', icon: <Home size={24} />, path: '/' },
  { label: 'Mapa', icon: <MapPin size={24} />, path: '/mapa' },
  { label: 'Mkt', icon: <Video size={24} />, path: '/marketing' },
  { label: 'Imóveis', icon: <Building2 size={24} />, path: '/imoveis' },
  { label: 'Scraping', icon: <Download size={24} />, path: '/imoveis-scraping' },
  { label: 'Clientes', icon: <Users size={24} />, path: '/clientes' },
  { label: 'Config', icon: <Settings size={24} />, path: '/config' },
];

export function BottomNav() {
  const [location, navigate] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border backdrop-blur-md bg-opacity-95 z-50">
      <div className="flex justify-around items-center h-20 max-w-screen-sm mx-auto overflow-x-auto">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-lg transition-all duration-200 whitespace-nowrap',
              location === item.path
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground'
            )}
            title={item.label}
          >
            {item.icon}
            <span className="text-xs font-roboto font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
