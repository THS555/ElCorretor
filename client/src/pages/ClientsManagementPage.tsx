import { useState } from 'react';
import { Plus, Edit2, Trash2, X, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Gestão de Clientes - CRUD completo com origem e financiamento
 * Dark Mode Luxuoso
 */

export default function ClientsManagementPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    origin: 'Website', // Facebook, Instagram, Website, Referência, etc
    financingAmount: '',
    approvedFinancing: '',
    fgts: '',
    subsidy: '',
    installments: '',
    modality: 'Imóvel pronto', // Imóvel pronto, Terreno + construção, Apenas terreno
  });

  // Mock data
  const [clients, setClients] = useState([
    {
      id: '1',
      name: 'João Silva',
      email: 'joao@email.com',
      phone: '(51) 99999-1234',
      origin: 'Facebook',
      financingAmount: 300000,
      approvedFinancing: 280000,
      fgts: 20000,
      subsidy: 224000,
      installments: 360,
      modality: 'Imóvel pronto',
    },
    {
      id: '2',
      name: 'Maria Santos',
      email: 'maria@email.com',
      phone: '(51) 98888-5678',
      origin: 'Instagram',
      financingAmount: 150000,
      approvedFinancing: 150000,
      fgts: 0,
      subsidy: 120000,
      installments: 240,
      modality: 'Terreno + construção',
    },
  ]);

  const handleAddClient = () => {
    setEditingId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      origin: 'Website',
      financingAmount: '',
      approvedFinancing: '',
      fgts: '',
      subsidy: '',
      installments: '',
      modality: 'Imóvel pronto',
    });
    setShowForm(true);
  };

  const handleEditClient = (client: any) => {
    setEditingId(client.id);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone,
      origin: client.origin,
      financingAmount: client.financingAmount.toString(),
      approvedFinancing: client.approvedFinancing.toString(),
      fgts: client.fgts.toString(),
      subsidy: client.subsidy.toString(),
      installments: client.installments.toString(),
      modality: client.modality,
    });
    setShowForm(true);
  };

  const handleDeleteClient = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      setClients(clients.filter((c) => c.id !== id));
    }
  };

  const handleSaveClient = async () => {
    if (!formData.name || !formData.phone) {
      alert('Preencha os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (editingId) {
        setClients(
          clients.map((c) =>
            c.id === editingId
              ? {
                  ...c,
                  ...formData,
                  financingAmount: parseInt(formData.financingAmount) || 0,
                  approvedFinancing: parseInt(formData.approvedFinancing) || 0,
                  fgts: parseInt(formData.fgts) || 0,
                  subsidy: parseInt(formData.subsidy) || 0,
                  installments: parseInt(formData.installments) || 0,
                }
              : c
          )
        );
      } else {
        setClients([
          ...clients,
          {
            id: Date.now().toString(),
            ...formData,
            financingAmount: parseInt(formData.financingAmount) || 0,
            approvedFinancing: parseInt(formData.approvedFinancing) || 0,
            fgts: parseInt(formData.fgts) || 0,
            subsidy: parseInt(formData.subsidy) || 0,
            installments: parseInt(formData.installments) || 0,
          },
        ]);
      }

      setShowForm(false);
      alert('✅ Cliente salvo com sucesso!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-background pb-24 bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: 'url(/backgrounds/2.png)',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/40 pointer-events-none"></div>
      <div className="relative z-10">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Gestão de Clientes</h1>
            <p className="text-sm text-muted-foreground mt-1">Cadastre, edite e gerencie seus clientes</p>
          </div>
          <Button
            onClick={handleAddClient}
            className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
          >
            <Plus size={18} className="mr-2" />
            Novo Cliente
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end">
            <div className="w-full bg-card border-t border-border rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-montserrat font-bold text-foreground">
                  {editingId ? 'Editar Cliente' : 'Novo Cliente'}
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 hover:bg-muted/20 rounded-lg transition-colors"
                >
                  <X size={20} className="text-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Dados Pessoais */}
                <div className="space-y-3">
                  <h3 className="font-montserrat font-bold text-foreground text-sm">Dados Pessoais</h3>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Nome *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nome completo"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Email
                    </label>
                    <Input
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@exemplo.com"
                      type="email"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Telefone *
                    </label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="(51) 99999-1234"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Origem do Cliente
                    </label>
                    <select
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground font-roboto text-sm"
                    >
                      <option>Facebook</option>
                      <option>Instagram</option>
                      <option>Website</option>
                      <option>Referência</option>
                      <option>Indicação</option>
                      <option>Outro</option>
                    </select>
                  </div>
                </div>

                {/* Financiamento */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h3 className="font-montserrat font-bold text-foreground text-sm">Financiamento</h3>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Valor a Financiar (R$)
                    </label>
                    <Input
                      value={formData.financingAmount}
                      onChange={(e) => setFormData({ ...formData, financingAmount: e.target.value })}
                      placeholder="300000"
                      type="number"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Valor Aprovado (R$)
                    </label>
                    <Input
                      value={formData.approvedFinancing}
                      onChange={(e) => setFormData({ ...formData, approvedFinancing: e.target.value })}
                      placeholder="280000"
                      type="number"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        FGTS (R$)
                      </label>
                      <Input
                        value={formData.fgts}
                        onChange={(e) => setFormData({ ...formData, fgts: e.target.value })}
                        placeholder="0"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                        Subsídio (R$)
                      </label>
                      <Input
                        value={formData.subsidy}
                        onChange={(e) => setFormData({ ...formData, subsidy: e.target.value })}
                        placeholder="224000"
                        type="number"
                        className="bg-muted/50 border-muted/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Parcelas
                    </label>
                    <Input
                      value={formData.installments}
                      onChange={(e) => setFormData({ ...formData, installments: e.target.value })}
                      placeholder="360"
                      type="number"
                      className="bg-muted/50 border-muted/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-roboto font-medium text-foreground block mb-1">
                      Modalidade
                    </label>
                    <select
                      value={formData.modality}
                      onChange={(e) => setFormData({ ...formData, modality: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground font-roboto text-sm"
                    >
                      <option>Imóvel pronto</option>
                      <option>Terreno + construção</option>
                      <option>Apenas terreno</option>
                    </select>
                  </div>
                </div>

                {/* Botões */}
                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <Button
                    onClick={() => setShowForm(false)}
                    variant="outline"
                    className="flex-1 border-muted/50 hover:bg-muted/10 text-foreground font-roboto font-medium"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleSaveClient}
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin mr-2" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save size={18} className="mr-2" />
                        Salvar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clients List */}
        <div className="space-y-2">
          {clients.length === 0 ? (
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-8 text-center">
              <p className="text-muted-foreground font-roboto">Nenhum cliente cadastrado</p>
              <Button
                onClick={handleAddClient}
                className="mt-4 bg-gradient-to-r from-primary to-emerald-600 text-white font-montserrat font-bold"
              >
                <Plus size={18} className="mr-2" />
                Adicionar Primeiro Cliente
              </Button>
            </div>
          ) : (
            clients.map((client) => (
              <div
                key={client.id}
                className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
              >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-montserrat font-bold text-foreground">{client.name}</h3>
                      <p className="text-xs text-muted-foreground font-roboto mt-1 cursor-pointer hover:text-primary">
                        {client.phone}
                      </p>
                    <p className="text-xs text-muted-foreground font-roboto">
                      Origem: <span className="text-primary">{client.origin}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-montserrat font-bold text-primary">
                      R$ {client.financingAmount.toLocaleString('pt-BR')}
                    </p>
                    <p className="text-xs text-muted-foreground font-roboto">Financiamento</p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs text-foreground/70 font-roboto">
                  <div>
                    <strong>Aprovado:</strong> R$ {client.approvedFinancing.toLocaleString('pt-BR')}
                  </div>
                  <div>
                    <strong>Subsídio:</strong> R$ {client.subsidy.toLocaleString('pt-BR')}
                  </div>
                  <div>
                    <strong>FGTS:</strong> R$ {client.fgts.toLocaleString('pt-BR')}
                  </div>
                  <div>
                    <strong>Parcelas:</strong> {client.installments}x
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEditClient(client)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-primary/50 hover:bg-primary/10 text-primary font-roboto font-medium"
                  >
                    <Edit2 size={14} className="mr-1" />
                    Editar
                  </Button>
                  <Button
                    onClick={() => handleDeleteClient(client.id)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-red-500/50 hover:bg-red-500/10 text-red-400 font-roboto font-medium"
                  >
                    <Trash2 size={14} className="mr-1" />
                    Excluir
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
