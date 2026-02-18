import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface PremiumButtonProps {
  children: ReactNode;
  onClick?: () => void;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * PremiumButton - Botão sofisticado estilo premium
 * Design: Dark com gradiente sutil, bordas arredondadas suaves, sombra elegante
 * Baseado na referência de botões premium com estilo retangular
 */
export function PremiumButton({
  children,
  onClick,
  icon: Icon,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
}: PremiumButtonProps) {
  // Tamanhos
  const sizeClasses = {
    sm: 'h-10 px-4 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-14 px-8 text-lg',
  };

  // Variantes de cor
  const variantClasses = {
    primary: `
      bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800
      hover:from-slate-700 hover:via-slate-600 hover:to-slate-700
      border-slate-600/50
      shadow-[0_4px_20px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]
      hover:shadow-[0_6px_25px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.15)]
    `,
    secondary: `
      bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900
      hover:from-slate-800 hover:via-slate-700 hover:to-slate-800
      border-slate-700/50
      shadow-[0_4px_20px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)]
      hover:shadow-[0_6px_25px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]
    `,
    accent: `
      bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-800
      hover:from-emerald-700 hover:via-emerald-600 hover:to-emerald-700
      border-emerald-600/50
      shadow-[0_4px_20px_rgba(16,185,129,0.2),inset_0_1px_0_rgba(255,255,255,0.1)]
      hover:shadow-[0_6px_25px_rgba(16,185,129,0.3),inset_0_1px_0_rgba(255,255,255,0.15)]
    `,
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        flex items-center justify-center gap-3
        rounded-xl
        border
        font-montserrat font-semibold
        text-white
        transition-all duration-300 ease-out
        transform hover:scale-[1.02] active:scale-[0.98]
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        overflow-hidden
        ${className}
      `}
    >
      {/* Efeito de brilho no topo */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      
      {/* Efeito de reflexo */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
      
      {/* Conteúdo */}
      <span className="relative z-10 flex items-center gap-2">
        {Icon && <Icon size={size === 'sm' ? 16 : size === 'md' ? 18 : 20} />}
        {children}
      </span>
    </button>
  );
}

/**
 * PremiumButtonGrid - Grid de botões premium para ações rápidas
 */
interface PremiumButtonGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

export function PremiumButtonGrid({
  children,
  columns = 2,
  className = '',
}: PremiumButtonGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
  };

  return (
    <div className={`grid ${gridCols[columns]} gap-3 ${className}`}>
      {children}
    </div>
  );
}

/**
 * PremiumCard - Card premium para estatísticas
 */
interface PremiumCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  onClick?: () => void;
}

export function PremiumCard({ title, value, icon: Icon, onClick }: PremiumCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        relative
        p-5
        rounded-xl
        bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800
        border border-slate-600/30
        shadow-[0_4px_20px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.08)]
        transition-all duration-300
        ${onClick ? 'cursor-pointer hover:scale-[1.02] hover:shadow-[0_6px_25px_rgba(0,0,0,0.4)]' : ''}
        overflow-hidden
      `}
    >
      {/* Efeito de brilho */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/3 to-transparent pointer-events-none" />
      
      <div className="relative z-10">
        {Icon && (
          <div className="mb-3 p-2 w-fit rounded-lg bg-slate-900/50 border border-slate-600/30">
            <Icon size={20} className="text-emerald-400" />
          </div>
        )}
        <p className="text-3xl font-montserrat font-bold text-white mb-1">{value}</p>
        <p className="text-sm text-slate-400 font-roboto">{title}</p>
      </div>
    </div>
  );
}

export default PremiumButton;
