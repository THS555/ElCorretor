import { useState } from 'react';
import { CheckCircle, XCircle, Trash2, Eye, Filter, Search, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Painel de Administração de Imóveis Scrapeados
 * Gerenciar, filtrar, aprovar e rejeitar imóveis capturados automaticamente
 */

type ScrapedProperty = {
  id: number;
  title: string;
  sourceName: string;
  price: number | null;
  type: string | null;
  city: string | null;
  status: string;
  createdAt: Date;
  approvedAt: Date | null;
};

export default function ScrapingAdminPage() {
  const [selectedStatus, setSelectedStatus] = useState<string>('novo');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<ScrapedProperty | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedForReject, setSelectedForReject] = useState<number | null>(null);

  // Buscar estatísticas
  const { data: stats = { novo: 0, revisado: 0, aprovado: 0, rejeitado: 0, duplicado: 0 } } = 
    trpc.property.scrapedStats.useQuery();

  // Buscar imóveis scrapeados
  const { data: scrapedProperties = [], refetch: refetchProperties, isLoading } = 
    trpc.property.scrapedList.useQuery({ status: selectedStatus });

  // Mutações
  const approveMutation = trpc.property.scrapedApprove.useMutation({
    onSuccess: () => {
      refetchProperties();
      setSelectedProperty(null);
    },
  });

  const rejectMutation = trpc.property.scrapedReject.useMutation({
    onSuccess: () => {
      refetchProperties();
      setSelectedProperty(null);
      setShowRejectDialog(false);
      setRejectReason('');
    },
  });

  const deleteMutation = trpc.property.scrapedDelete.useMutation({
    onSuccess: () => {
      refetchProperties();
      setSelectedProperty(null);
    },
  });

  const handleApprove = (id: number) => {
    approveMutation.mutate({ id });
  };

  const handleRejectClick = (id: number) => {
    setSelectedForReject(id);
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = () => {
    if (selectedForReject && rejectReason.trim()) {
      rejectMutation.mutate({ id: selectedForReject, reason: rejectReason });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja deletar este imóvel?')) {
      deleteMutation.mutate({ id });
    }
  };

  const filteredProperties = scrapedProperties.filter((p: ScrapedProperty) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    novo: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    revisado: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    aprovado: 'bg-green-500/20 text-green-400 border-green-500/30',
    rejeitado: 'bg-red-500/20 text-red-400 border-red-500/30',
    duplicado: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Painel de Scraping</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerenciar e aprovar imóveis capturados automaticamente</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Novo', value: stats.novo, color: 'from-blue-600 to-blue-400' },
            { label: 'Revisado', value: stats.revisado, color: 'from-yellow-600 to-yellow-400' },
            { label: 'Aprovado', value: stats.aprovado, color: 'from-green-600 to-green-400' },
            { label: 'Rejeitado', value: stats.rejeitado, color: 'from-red-600 to-red-400' },
            { label: 'Duplicado', value: stats.duplicado, color: 'from-purple-600 to-purple-400' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300 cursor-pointer"
              onClick={() => setSelectedStatus(stat.label.toLowerCase())}
            >
              <p className="text-xs text-muted-foreground font-roboto">{stat.label}</p>
              <p className={`text-2xl font-montserrat font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 space-y-3">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por título ou cidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-muted/50 border-muted/50"
              />
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              className="border-muted/50"
            >
              <Filter size={18} />
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
              <div>
                <label className="text-xs font-roboto font-bold text-foreground block mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground text-sm"
                >
                  <option value="novo">Novo</option>
                  <option value="revisado">Revisado</option>
                  <option value="aprovado">Aprovado</option>
                  <option value="rejeitado">Rejeitado</option>
                  <option value="duplicado">Duplicado</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Properties Table */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Carregando...</div>
          ) : filteredProperties.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <AlertCircle size={32} className="mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">Nenhum imóvel encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Título</th>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Fonte</th>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Cidade</th>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Preço</th>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-montserrat font-bold text-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProperties.map((property: ScrapedProperty) => (
                    <tr key={property.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 text-foreground font-roboto max-w-xs truncate">
                        {property.title}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-roboto text-xs">
                        {property.sourceName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-roboto">
                        {property.city}
                      </td>
                      <td className="px-4 py-3 text-foreground font-montserrat font-bold">
                        {property.price ? `R$ ${(property.price / 1000).toFixed(0)}k` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-roboto font-bold border ${statusColors[property.status] || statusColors.novo}`}>
                          {property.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => setSelectedProperty(property)}
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:bg-primary/10"
                          >
                            <Eye size={16} />
                          </Button>
                          {property.status === 'novo' && (
                            <>
                              <Button
                                onClick={() => handleApprove(property.id)}
                                disabled={approveMutation.isPending}
                                variant="ghost"
                                size="sm"
                                className="text-green-500 hover:bg-green-500/10"
                              >
                                <CheckCircle size={16} />
                              </Button>
                              <Button
                                onClick={() => handleRejectClick(property.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:bg-red-500/10"
                              >
                                <XCircle size={16} />
                              </Button>
                            </>
                          )}
                          <Button
                            onClick={() => handleDelete(property.id)}
                            disabled={deleteMutation.isPending}
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end">
          <div className="w-full bg-card border-t border-border rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-montserrat font-bold text-foreground">{selectedProperty.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">{selectedProperty.sourceName}</p>
              </div>
              <button
                onClick={() => setSelectedProperty(null)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground font-roboto">Preço</p>
                <p className="text-lg font-montserrat font-bold text-foreground">
                  {selectedProperty.price ? `R$ ${(selectedProperty.price / 1000).toFixed(0)}k` : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-roboto">Cidade</p>
                <p className="text-lg font-montserrat font-bold text-foreground">{selectedProperty.city}</p>
              </div>
            </div>

            {selectedProperty.status === 'novo' && (
              <div className="flex gap-2 pt-4 border-t border-border">
                <Button
                  onClick={() => handleApprove(selectedProperty.id)}
                  disabled={approveMutation.isPending}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-montserrat font-bold"
                >
                  <CheckCircle size={18} className="mr-2" />
                  Aprovar
                </Button>
                <Button
                  onClick={() => handleRejectClick(selectedProperty.id)}
                  variant="outline"
                  className="flex-1 border-red-500/50 text-red-500 hover:bg-red-500/10 font-montserrat font-bold"
                >
                  <XCircle size={18} className="mr-2" />
                  Rejeitar
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Dialog */}
      {showRejectDialog && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card rounded-xl border border-border p-6 max-w-sm space-y-4">
            <h3 className="text-lg font-montserrat font-bold text-foreground">Motivo da Rejeição</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Descreva o motivo da rejeição..."
              className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground placeholder-muted-foreground text-sm resize-none h-24"
            />
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setShowRejectDialog(false);
                  setRejectReason('');
                  setSelectedForReject(null);
                }}
                variant="outline"
                className="flex-1 border-muted/50"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleRejectConfirm}
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-montserrat font-bold"
              >
                Rejeitar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
