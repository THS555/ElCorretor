import { useState, useEffect } from 'react';
import { Users, Plus, Search, Phone, Mail, Edit2, Trash2, Eye, ChevronLeft, Check, DollarSign, Home, Percent, Filter, MessageSquare, Calendar, FileText, Clock, Send, Loader2, Download } from 'lucide-react';
import { PremiumButton, PremiumButtonGrid } from '@/components/PremiumButton';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { PropertySkeletonList } from '@/components/PropertySkeleton'; function InteractionsSection({ leadId }: { leadId: number }) {
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'chamada' | 'mensagem' | 'email' | 'visita' | 'reuniao' | 'proposta' | 'negociacao' | 'acompanhamento' | 'outro'>('mensagem');
  const utils = trpc.useUtils();

  const { data: interactions, isLoading } = trpc.interactions.list.useQuery({ leadId });

  const createMutation = trpc.interactions.create.useMutation({
    onSuccess: () => {
      utils.interactions.list.invalidate({ leadId });
      setDescription('');
    }
  });

  const deleteMutation = trpc.interactions.delete.useMutation({
    onSuccess: () => {
      utils.interactions.list.invalidate({ leadId });
    }
  });

  const handleAddInteraction = () => {
    if (!description.trim()) return;
    createMutation.mutate({
      leadId,
      type,
      description,
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'chamada': return <Phone size={16} />;
      case 'mensagem': return <MessageSquare size={16} />;
      case 'email': return <Mail size={16} />;
      case 'visita':
      case 'reuniao': return <Calendar size={16} />;
      case 'proposta':
      case 'negociacao': return <DollarSign size={16} />;
      case 'acompanhamento': return <Clock size={16} />;
      default: return <FileText size={16} />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      chamada: 'Chamada',
      mensagem: 'Mensagem',
      email: 'Email',
      visita: 'Visita',
      reuniao: 'Reunião',
      proposta: 'Proposta',
      negociacao: 'Negociação',
      acompanhamento: 'Acompanhamento',
      outro: 'Outro'
    };
    return labels[type] || type;
  };

  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      <h3 className="text-lg font-bold text-white flex items-center gap-2">
        <Clock size={20} className="text-amber-400" />
        Histórico de Interações
      </h3>

      {/* Novo Registro */}
      <div className="space-y-3 p-4 bg-slate-900/50 rounded-lg border border-slate-600/20">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {(['mensagem', 'chamada', 'visita', 'proposta', 'acompanhamento'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${type === t
                ? 'bg-amber-500 text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
            >
              {getIcon(t)}
              {getTypeLabel(t)}
            </button>
          ))}
        </div>

        <div className="relative">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="O que aconteceu nesta interação?"
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-3 text-sm min-h-[80px] focus:ring-1 focus:ring-amber-500 outline-none transition-all"
          />
          <button
            onClick={handleAddInteraction}
            disabled={!description.trim() || createMutation.isPending}
            className="absolute bottom-3 right-3 p-2 bg-amber-500 text-slate-900 rounded-lg hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>

      {/* Lista de Interações */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
          </div>
        ) : interactions && interactions.length > 0 ? (
          interactions.map((interaction: any) => (
            <div key={interaction.id} className="relative pl-6 border-l border-slate-600/50 pb-4 last:pb-0">
              <div className="absolute left-[-5px] top-1 h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-600/20 hover:border-slate-500/30 transition-colors group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded bg-slate-700/50 text-amber-400">
                      {getIcon(interaction.type)}
                    </span>
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      {getTypeLabel(interaction.type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400">
                      {new Date(interaction.createdAt).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <button
                      onClick={() => deleteMutation.mutate({ id: interaction.id })}
                      className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {interaction.description}
                </p>
                {interaction.outcome && (
                  <div className="mt-2 pt-2 border-t border-slate-700/50 flex gap-2">
                    <span className="text-[10px] font-bold text-amber-500 uppercase">Resultado:</span>
                    <span className="text-xs text-slate-400">{interaction.outcome}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 px-4 bg-slate-900/30 rounded-lg border border-dashed border-slate-700">
            <MessageSquare size={32} className="mx-auto text-slate-600 mb-3" />
            <p className="text-sm text-slate-400">Nenhuma interação registrada ainda.</p>
            <p className="text-xs text-slate-500 mt-1">Comece registrando o primeiro contato!</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentsSection({ leadId }: { leadId: number }) {
  const utils = trpc.useUtils();
  const { data: documents, isLoading } = trpc.attachments.list.useQuery({ leadId });

  const deleteMutation = trpc.attachments.delete.useMutation({
    onSuccess: () => {
      utils.attachments.list.invalidate({ leadId });
    }
  });

  const createMutation = trpc.attachments.create.useMutation({
    onSuccess: () => {
      utils.attachments.list.invalidate({ leadId });
    }
  });

  const handleAddMockDocument = () => {
    createMutation.mutate({
      leadId,
      name: `Simulação MCMV - ${new Date().toLocaleDateString()}`,
      url: "https://example.com/document.pdf",
      type: "pdf",
      category: "simulacao",
      size: 1024 * 1024 * 2, // 2MB
    });
  };

  const getFileIcon = (type: string) => {
    if (type.includes('image')) return <Eye size={18} className="text-sky-400" />;
    return <FileText size={18} className="text-sky-400" />;
  };

  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      <h3 className="text-lg font-bold text-white flex items-center gap-2">
        <Eye size={20} className="text-sky-400" />
        Documentos e Anexos
      </h3>

      <div className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 text-sky-400 animate-spin" />
          </div>
        ) : documents && documents.length > 0 ? (
          documents.map((doc: any) => (
            <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-900/40 rounded-lg border border-slate-600/20 group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-sky-500/10 rounded">
                  {getFileIcon(doc.type)}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">{doc.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase">{doc.category} • {doc.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.open(doc.url, '_blank')}
                  className="p-1.5 text-slate-400 hover:text-sky-400 transition-colors"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => deleteMutation.mutate({ id: doc.id })}
                  className="p-1.5 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400">Nenhum documento anexado ainda.</p>
        )}

        <PremiumButton
          onClick={handleAddMockDocument}
          icon={Plus}
          variant="secondary"
          size="sm"
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? 'Anexando...' : 'Anexar Documento'}
        </PremiumButton>
      </div>
    </div>
  );
}

/**
 * Design: Dark Mode Luxuoso Premium
 * - Listagem de clientes com cards premium
 * - CRUD completo integrado com tRPC
 * - Campos de valores e comissões para VGV
 * - Cálculo automático de comissões (2.5% padrão)
 */

interface Client {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  origin: string | null;
  status: string | null;
  lastContact: Date | null;
  birthDate: Date | null;
  // Financiamento
  financingAmount: number | null;
  approvedFinancing: number | null;
  fgts: number | null;
  subsidy: number | null;
  installments: number | null;
  modality: string | null;
  // Valores e Comissões
  purchaseType: string | null;
  landValue: number | null;
  houseValue: number | null;
  landValueCaixa: number | null;
  houseValueCaixa: number | null;
  landCommissionPercent: string | null;
  houseCommissionPercent: string | null;
  landCommission: number | null;
  houseCommission: number | null;
  createdAt: Date;
}

// Componente de input monetário
function CurrencyInput({
  value,
  onChange,
  label,
  placeholder = "R$ 0,00"
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  placeholder?: string;
}) {
  const [displayValue, setDisplayValue] = useState(
    value > 0 ? formatCurrencyInput(value) : ''
  );

  function formatCurrencyInput(val: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  }

  function parseCurrencyInput(val: string): number {
    const numbers = val.replace(/\D/g, '');
    return parseInt(numbers || '0', 10) / 100;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const numericValue = parseCurrencyInput(rawValue);
    setDisplayValue(formatCurrencyInput(numericValue));
    onChange(numericValue);
  };

  useEffect(() => {
    setDisplayValue(value > 0 ? formatCurrencyInput(value) : '');
  }, [value]);

  return (
    <div>
      <label className="text-sm text-slate-400">{label}</label>
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2 mt-1"
      />
    </div>
  );
}

export default function ClientsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState<number | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [clientFilters, setClientFilters] = useState({
    minValue: 0,
    maxValue: 0,
    purchaseType: '',
  });

  // tRPC queries
  const { data: rawClients = [], isLoading, refetch } = trpc.leads.list.useQuery();
  const clients = rawClients.map((c: any) => ({
    ...c,
    landCommission: c.landCommission ? Number(c.landCommission) : null,
    houseCommission: c.houseCommission ? Number(c.houseCommission) : null,
  }));
  const createMutation = trpc.leads.create.useMutation({ onSuccess: () => refetch() });
  const updateMutation = trpc.leads.update.useMutation({ onSuccess: () => refetch() });
  const deleteMutation = trpc.leads.delete.useMutation({ onSuccess: () => refetch() });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    origin: 'Indicação',
    status: 'novo',
    // Financiamento
    financingAmount: 0,
    approvedFinancing: 0,
    fgts: 0,
    subsidy: 0,
    installments: 420,
    modality: 'Imóvel Pronto',
    // Valores e Comissões
    purchaseType: 'imovel_pronto',
    landValue: 0,
    houseValue: 0,
    landValueCaixa: 0,
    houseValueCaixa: 0,
    landCommissionPercent: '2.5',
    houseCommissionPercent: '2.5',
    birthDate: '',
  });

  // Cálculo automático de comissões com percentuais individuais
  const landCommissionRate = parseFloat(formData.landCommissionPercent || '2.5') / 100;
  const houseCommissionRate = parseFloat(formData.houseCommissionPercent || '2.5') / 100;
  const landCommission = formData.landValue * landCommissionRate;
  const houseCommission = formData.houseValue * houseCommissionRate;

  const filteredClients = clients.filter((client: Client) => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.phone && client.phone.includes(searchTerm)) ||
      (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = !clientFilters.purchaseType || client.purchaseType === clientFilters.purchaseType;
    const totalValue = (client.landValue || 0) + (client.houseValue || 0);
    const matchesValue = (!clientFilters.minValue || totalValue >= clientFilters.minValue) &&
      (!clientFilters.maxValue || totalValue <= clientFilters.maxValue);
    return matchesSearch && matchesType && matchesValue;
  });

  const handleSaveClient = async () => {
    if (!formData.name) {
      alert('Nome é obrigatório');
      return;
    }

    const clientData = {
      name: formData.name,
      phone: formData.phone || null,
      email: formData.email || null,
      origin: formData.origin,
      status: formData.status,
      financingAmount: formData.financingAmount || null,
      approvedFinancing: formData.approvedFinancing || null,
      fgts: formData.fgts || null,
      subsidy: formData.subsidy || null,
      installments: formData.installments,
      modality: formData.modality,
      purchaseType: formData.purchaseType,
      landValue: formData.landValue || null,
      houseValue: formData.houseValue || null,
      landValueCaixa: formData.landValueCaixa || null,
      houseValueCaixa: formData.houseValueCaixa || null,
      landCommissionPercent: formData.landCommissionPercent,
      houseCommissionPercent: formData.houseCommissionPercent,
      birthDate: formData.birthDate ? new Date(formData.birthDate) : null,
    };

    try {
      if (editingClient) {
        await updateMutation.mutateAsync({ id: editingClient.id, ...clientData });
      } else {
        await createMutation.mutateAsync(clientData);
      }
      resetForm();
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      alert('Erro ao salvar cliente');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingClient(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      origin: 'Indicação',
      status: 'novo',
      financingAmount: 0,
      approvedFinancing: 0,
      fgts: 0,
      subsidy: 0,
      installments: 420,
      modality: 'Imóvel Pronto',
      purchaseType: 'imovel_pronto',
      landValue: 0,
      houseValue: 0,
      landValueCaixa: 0,
      houseValueCaixa: 0,
      landCommissionPercent: '2.5',
      houseCommissionPercent: '2.5',
      birthDate: '',
    });
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      phone: client.phone || '',
      email: client.email || '',
      origin: client.origin || 'Indicação',
      status: client.status || 'novo',
      financingAmount: client.financingAmount || 0,
      approvedFinancing: client.approvedFinancing || 0,
      fgts: client.fgts || 0,
      subsidy: client.subsidy || 0,
      installments: client.installments || 420,
      modality: client.modality || 'Imóvel Pronto',
      purchaseType: client.purchaseType || 'imovel_pronto',
      landValue: client.landValue || 0,
      houseValue: client.houseValue || 0,
      landValueCaixa: client.landValueCaixa || 0,
      houseValueCaixa: client.houseValueCaixa || 0,
      landCommissionPercent: client.landCommissionPercent || '2.5',
      houseCommissionPercent: client.houseCommissionPercent || '2.5',
      birthDate: client.birthDate ? new Date(client.birthDate).toISOString().split('T')[0] : '',
    });
    setShowForm(true);
  };

  const handleDeleteClient = async (clientId: number) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      try {
        await deleteMutation.mutateAsync({ id: clientId });
      } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        alert('Erro ao excluir cliente');
      }
    }
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const purchaseTypeLabels: Record<string, string> = {
    imovel_pronto: 'Imóvel Pronto',
    terreno_construcao: 'Aquisição de Terreno e Construção',
    terreno: 'Aquisição de Terreno',
  };

  // Visualizacao de detalhes
  if (showDetails) {
    const client = clients.find((c: Client) => c.id === showDetails);
    if (!client) return null;

    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDetails(null)}
                className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
              >
                <ChevronLeft className="h-5 w-5 text-white" />
              </button>
              <h1 className="text-xl font-bold text-white">Detalhes do Cliente</h1>
            </div>
          </div>
        </div>

        <div className="container py-6 space-y-6">
          {/* Dados Pessoais */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-xl font-bold text-white">{client.name}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-slate-300">
                <Phone size={16} className="text-slate-400" />
                {client.phone || 'Não informado'}
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail size={16} className="text-slate-400" />
                {client.email || 'Não informado'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Origem:</span>
              <span className="text-white">{client.origin}</span>
            </div>
            {client.purchaseType && (
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Tipo de Compra:</span>
                <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm border border-emerald-500/30">
                  {purchaseTypeLabels[client.purchaseType] || client.purchaseType}
                </span>
              </div>
            )}
          </div>

          {/* Valores do Imóvel */}
          {(client.landValue || client.houseValue) && (
            <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Home size={20} className="text-emerald-400" />
                Valores do Imóvel
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-slate-400">Valor do Terreno</span>
                  <p className="text-lg font-bold text-white">{formatCurrency(client.landValue)}</p>
                </div>
                <div>
                  <span className="text-sm text-slate-400">Valor da Casa</span>
                  <p className="text-lg font-bold text-white">{formatCurrency(client.houseValue)}</p>
                </div>
                <div>
                  <span className="text-sm text-slate-400">Valor Terreno Caixa</span>
                  <p className="text-lg font-bold text-slate-300">{formatCurrency(client.landValueCaixa)}</p>
                </div>
                <div>
                  <span className="text-sm text-slate-400">Valor Casa Caixa</span>
                  <p className="text-lg font-bold text-slate-300">{formatCurrency(client.houseValueCaixa)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Comissões */}
          {(client.landCommission || client.houseCommission) && (
            <div className="rounded-xl bg-gradient-to-br from-emerald-900/30 via-emerald-800/20 to-slate-800 border border-emerald-500/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                <Percent size={20} />
                Comissões
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-slate-400">Comissão Terreno</span>
                  <p className="text-xl font-bold text-emerald-400">{formatCurrency(client.landCommission || 0)}</p>
                </div>
                <div>
                  <span className="text-sm text-slate-400">Comissão Casa</span>
                  <p className="text-xl font-bold text-emerald-400">{formatCurrency(client.houseCommission || 0)}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-emerald-500/30">
                <span className="text-sm text-slate-400">Total de Comissões</span>
                <p className="text-2xl font-bold text-emerald-400">
                  {formatCurrency((client.landCommission || 0) + (client.houseCommission || 0))}
                </p>
              </div>
            </div>
          )}

          {/* Financiamento */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <DollarSign size={20} className="text-emerald-400" />
              Financiamento
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-slate-400">Valor a Financiar</span>
                <p className="text-lg font-bold text-white">{formatCurrency(client.financingAmount)}</p>
              </div>
              <div>
                <span className="text-sm text-slate-400">Valor Aprovado</span>
                <p className="text-lg font-bold text-emerald-400">{formatCurrency(client.approvedFinancing)}</p>
              </div>
              <div>
                <span className="text-sm text-slate-400">FGTS</span>
                <p className="text-lg font-bold text-white">{formatCurrency(client.fgts)}</p>
              </div>
              <div>
                <span className="text-sm text-slate-400">Subsídio</span>
                <p className="text-lg font-bold text-white">{formatCurrency(client.subsidy)}</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-600/30">
              <span className="text-slate-400">Parcelas</span>
              <span className="text-white font-bold">{client.installments} meses</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Modalidade</span>
              <span className="text-white">{client.modality}</span>
            </div>
          </div>

          <InteractionsSection leadId={client.id} />

          {/* Documentos */}
          <DocumentsSection leadId={client.id} />

          <PremiumButtonGrid columns={2}>
            <PremiumButton onClick={() => handleEditClient(client)} icon={Edit2} variant="accent">
              Editar
            </PremiumButton>
            <PremiumButton onClick={() => handleDeleteClient(client.id)} icon={Trash2} variant="secondary">
              Excluir
            </PremiumButton>
          </PremiumButtonGrid>
        </div>
      </div>
    );
  }

  // Formulário de criação/edição
  if (showForm) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
          <div className="container py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={resetForm}
                className="p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors"
              >
                <ChevronLeft className="h-5 w-5 text-white" />
              </button>
              <h1 className="text-xl font-bold text-white">
                {editingClient ? 'Editar Cliente' : 'Novo Cliente'}
              </h1>
            </div>
          </div>
        </div>

        <div className="container py-6 space-y-6">
          {/* Dados Pessoais */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold text-white">Dados Pessoais</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400">Nome *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-slate-900 border-slate-600 text-white"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">Telefone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
                  placeholder="(51) 99999-9999"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">Data de Nascimento</label>
                <Input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  className="bg-slate-900 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-slate-900 border-slate-600 text-white"
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">Origem do Cliente</label>
                <select
                  value={formData.origin}
                  onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
                >
                  <option value="Facebook">Facebook</option>
                  <option value="Instagram">Instagram</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Imobiliária">Imobiliária</option>
                  <option value="Indicação">Indicação</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tipo de Compra */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold text-white">Tipo de Compra</h2>
            <div>
              <label className="text-sm text-slate-400">O que o cliente comprou?</label>
              <select
                value={formData.purchaseType}
                onChange={(e) => setFormData({ ...formData, purchaseType: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
              >
                <option value="imovel_pronto">Imóvel Pronto</option>
                <option value="terreno_construcao">Aquisição de Terreno e Construção</option>
                <option value="terreno">Aquisição de Terreno</option>
              </select>
            </div>
          </div>

          {/* Valores do Imóvel */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold text-white">Valores do Imóvel</h2>
            <div className="grid grid-cols-2 gap-4">
              <CurrencyInput
                label="Valor do Terreno"
                value={formData.landValue}
                onChange={(value) => setFormData({ ...formData, landValue: value })}
              />
              <CurrencyInput
                label="Valor da Casa"
                value={formData.houseValue}
                onChange={(value) => setFormData({ ...formData, houseValue: value })}
              />
              <CurrencyInput
                label="Valor Terreno Caixa"
                value={formData.landValueCaixa}
                onChange={(value) => setFormData({ ...formData, landValueCaixa: value })}
              />
              <CurrencyInput
                label="Valor Casa Caixa"
                value={formData.houseValueCaixa}
                onChange={(value) => setFormData({ ...formData, houseValueCaixa: value })}
              />
            </div>
          </div>

          {/* Comissões */}
          <div className="rounded-xl bg-gradient-to-br from-emerald-900/30 via-emerald-800/20 to-slate-800 border border-emerald-500/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
              <Percent size={20} />
              Comissões
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400">% Comissão Terreno</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={formData.landCommissionPercent}
                  onChange={(e) => setFormData({ ...formData, landCommissionPercent: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
                  placeholder="2.5"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400">% Comissão Casa</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={formData.houseCommissionPercent}
                  onChange={(e) => setFormData({ ...formData, houseCommissionPercent: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
                  placeholder="2.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-emerald-500/30">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <span className="text-sm text-slate-400">Comissão Terreno</span>
                <p className="text-xl font-bold text-emerald-400">{formatCurrency(landCommission)}</p>
                <span className="text-xs text-slate-500">Calculado: {formData.landCommissionPercent}% de {formatCurrency(formData.landValue)}</span>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <span className="text-sm text-slate-400">Comissão Casa</span>
                <p className="text-xl font-bold text-emerald-400">{formatCurrency(houseCommission)}</p>
                <span className="text-xs text-slate-500">Calculado: {formData.houseCommissionPercent}% de {formatCurrency(formData.houseValue)}</span>
              </div>
            </div>
            <div className="bg-emerald-500/10 rounded-lg p-4">
              <span className="text-sm text-slate-400">Total de Comissões</span>
              <p className="text-2xl font-bold text-emerald-400">{formatCurrency(landCommission + houseCommission)}</p>
            </div>
          </div>

          {/* Financiamento */}
          <div className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <h2 className="text-lg font-bold text-white">Financiamento</h2>
            <div className="grid grid-cols-2 gap-4">
              <CurrencyInput
                label="Valor a Financiar"
                value={formData.financingAmount}
                onChange={(value) => setFormData({ ...formData, financingAmount: value })}
              />
              <CurrencyInput
                label="Valor Aprovado"
                value={formData.approvedFinancing}
                onChange={(value) => setFormData({ ...formData, approvedFinancing: value })}
              />
              <CurrencyInput
                label="FGTS"
                value={formData.fgts}
                onChange={(value) => setFormData({ ...formData, fgts: value })}
              />
              <CurrencyInput
                label="Subsídio"
                value={formData.subsidy}
                onChange={(value) => setFormData({ ...formData, subsidy: value })}
              />
            </div>
            <div>
              <label className="text-sm text-slate-400">Parcelas (meses)</label>
              <input
                type="number"
                inputMode="numeric"
                value={formData.installments}
                onChange={(e) => setFormData({ ...formData, installments: parseInt(e.target.value) || 420 })}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
                placeholder="420"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400">Modalidade</label>
              <select
                value={formData.modality}
                onChange={(e) => setFormData({ ...formData, modality: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-md p-2"
              >
                <option value="Imóvel Pronto">Imóvel Pronto</option>
                <option value="Aquisição de Terreno e Construção">Aquisição de Terreno e Construção</option>
                <option value="Aquisição de Terreno">Aquisição de Terreno</option>
                <option value="Construção em Terreno Próprio">Construção em Terreno Próprio</option>
              </select>
            </div>
          </div>

          <PremiumButton
            onClick={handleSaveClient}
            icon={Check}
            variant="accent"
            fullWidth
            size="lg"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : (editingClient ? 'Salvar Alterações' : 'Cadastrar Cliente')}
          </PremiumButton>
        </div>
      </div>
    );
  }

  // Listagem principal
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Clientes</h1>
            <PremiumButton onClick={() => setShowForm(true)} icon={Plus} variant="accent" size="sm">
              Novo Cliente
            </PremiumButton>
          </div>
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <Input
                  type="text"
                  placeholder="Buscar cliente..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary hover:bg-primary/30 transition-colors flex items-center gap-2"
              >
                <Filter size={18} />
                Filtros
              </button>
            </div>
            {showFilters && (
              <div className="bg-card/50 border border-border rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Tipo de Compra</label>
                    <select
                      value={clientFilters.purchaseType}
                      onChange={(e) => setClientFilters({ ...clientFilters, purchaseType: e.target.value })}
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    >
                      <option value="">Todos</option>
                      <option value="imovel_pronto">Imovel Pronto</option>
                      <option value="terreno_construcao">Terreno e Construcao</option>
                      <option value="terreno">Terreno</option>
                    </select>
                  </div>
                  <div></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Valor Minimo</label>
                    <input
                      type="number"
                      value={clientFilters.minValue}
                      onChange={(e) => setClientFilters({ ...clientFilters, minValue: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Valor Maximo</label>
                    <input
                      type="number"
                      value={clientFilters.maxValue}
                      onChange={(e) => setClientFilters({ ...clientFilters, maxValue: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                      className="w-full bg-background border border-border rounded-lg p-2 text-foreground mt-1"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container py-6">
        {isLoading ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-400 animate-pulse">Carregando clientes...</p>
            <PropertySkeletonList count={3} />
          </div>
        ) : filteredClients.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-400">{filteredClients.length} cliente{filteredClients.length !== 1 ? 's' : ''}</p>
            {filteredClients.map((client: Client) => (
              <div
                key={client.id}
                className="rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600/30 p-4 space-y-3 shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-montserrat font-bold text-white">{client.name}</h3>
                    <p className="text-xs text-slate-400">{client.origin} • Último contato: {client.lastContact ? new Date(client.lastContact).toLocaleDateString('pt-BR') : 'Não registrado'}</p>
                  </div>
                  {client.purchaseType && (
                    <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs border border-emerald-500/30">
                      {purchaseTypeLabels[client.purchaseType] || client.purchaseType}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-300">
                  <span className="flex items-center gap-1">
                    <Phone size={14} className="text-slate-400" />
                    {client.phone || 'N/A'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail size={14} className="text-slate-400" />
                    {client.email || 'N/A'}
                  </span>
                </div>

                {(client.landValue || client.houseValue) && (
                  <div className="flex items-center gap-4 text-sm pt-2 border-t border-slate-600/30">
                    <span className="text-emerald-400 font-bold">
                      <DollarSign size={14} className="inline" />
                      {formatCurrency((client.landValue || 0) + (client.houseValue || 0))}
                    </span>
                    {client.landCommission || client.houseCommission ? (
                      <span className="text-emerald-400/70">
                        Comissão: {formatCurrency((Number(client.landCommission) || 0) + (Number(client.houseCommission) || 0))}
                      </span>
                    ) : null}
                  </div>
                )}

                <PremiumButtonGrid columns={3}>
                  <PremiumButton onClick={() => setShowDetails(client.id)} icon={Eye} variant="secondary" size="sm">
                    Ver
                  </PremiumButton>
                  <PremiumButton onClick={() => handleEditClient(client)} icon={Edit2} variant="secondary" size="sm">
                    Editar
                  </PremiumButton>
                  <PremiumButton onClick={() => handleDeleteClient(client.id)} icon={Trash2} variant="secondary" size="sm">
                    Excluir
                  </PremiumButton>
                </PremiumButtonGrid>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400">Nenhum cliente encontrado</p>
            <PremiumButton onClick={() => setShowForm(true)} icon={Plus} variant="accent" className="mt-4">
              Cadastrar Primeiro Cliente
            </PremiumButton>
          </div>
        )}
      </div>
    </div>
  );
}
