import { cn } from '@/lib/utils';

/**
 * Componente de Skeleton para carregamento de imóveis
 * Design: Dark Mode Luxuoso Premium
 * - Animação de pulse suave
 * - Gradiente dark elegante
 * - Estrutura idêntica ao PropertyCard
 */

interface SkeletonProps {
  className?: string;
}

function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-slate-700/50',
        className
      )}
    />
  );
}

export function PropertySkeleton() {
  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-3 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      {/* Header: Tag + Preço */}
      <div className="flex items-start justify-between">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24" />
      </div>

      {/* Título */}
      <Skeleton className="h-5 w-3/4" />

      {/* Localização */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Características: quartos, banheiros, área */}
      <div className="flex items-center gap-4 pt-2 border-t border-slate-600/30">
        <div className="flex items-center gap-1">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-6" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-6" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>

      {/* Botões de ação */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-600/30">
        <Skeleton className="h-9 rounded-lg" />
        <Skeleton className="h-9 rounded-lg" />
        <Skeleton className="h-9 rounded-lg" />
      </div>
    </div>
  );
}

export function PropertySkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <PropertySkeleton key={index} />
      ))}
    </div>
  );
}

// Skeleton para cards da Home (versão compacta)
export function PropertyCardSkeleton() {
  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      {/* Imagem placeholder */}
      <Skeleton className="h-32 w-full rounded-none" />
      
      {/* Conteúdo */}
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-3/4" />
        <div className="flex items-center gap-3 pt-1">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  );
}

export function PropertyCardSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <PropertyCardSkeleton key={index} />
      ))}
    </div>
  );
}

// Spinner animado para carregamento geral
export function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={cn(
          'animate-spin rounded-full border-emerald-500 border-t-transparent',
          sizeClasses[size]
        )}
      />
    </div>
  );
}

// Tela de carregamento completa
export function LoadingScreen({ message = 'Carregando...' }: { message?: string }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div className="relative">
        {/* Círculo externo */}
        <div className="h-16 w-16 rounded-full border-4 border-slate-700 animate-pulse" />
        {/* Spinner interno */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-12 w-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
        </div>
      </div>
      <p className="text-slate-400 font-medium animate-pulse">{message}</p>
    </div>
  );
}

// Animação de carregamento com logo
export function BrandedLoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
      {/* Logo animado */}
      <div className="relative">
        <div className="text-4xl font-bold text-emerald-400 animate-pulse">
          ElCorretor
        </div>
        <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-shimmer" />
      </div>
      
      {/* Barra de progresso */}
      <div className="w-48 h-1 bg-slate-700 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 animate-loading-bar" />
      </div>
      
      <p className="text-slate-400 text-sm">Carregando imóveis...</p>
    </div>
  );
}

// Skeleton para estatísticas/cards
export function StatCardSkeleton() {
  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      <div className="flex items-start justify-between">
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

export function StatCardSkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}
