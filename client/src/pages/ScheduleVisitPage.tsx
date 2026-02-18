import { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, MessageSquare, Check, Loader2, Edit2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Agendamento de Visitas - Agendar, editar e gerenciar visitas de imóveis
 * Dark Mode Luxuoso
 */

interface Visit {
  id: number;
  propertyTitle: string;
  clientName: string;
  date: string;
  time: string;
  status: 'confirmado' | 'pendente';
  phone: string;
  clientPhone?: string;
  clientEmail?: string;
}

export default function ScheduleVisitPage() {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [propertyId, setPropertyId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  // Mock data - será substituído por dados reais
  const [upcomingVisits, setUpcomingVisits] = useState<Visit[]>([
    {
      id: 1,
      propertyTitle: 'Casa Moderna em Condomínio',
      clientName: 'João Silva',
      date: '2026-02-08',
      time: '14:00',
      status: 'confirmado',
      phone: '(51) 99999-1234',
    },
    {
      id: 2,
      propertyTitle: 'Terreno com Potencial Construtivo',
      clientName: 'Maria Santos',
      date: '2026-02-09',
      time: '10:00',
      status: 'pendente',
      phone: '(51) 98888-5678',
    },
    {
      id: 3,
      propertyTitle: 'Apartamento Moderno com Vista',
      clientName: 'Pedro Costa',
      date: '2026-02-10',
      time: '16:00',
      status: 'confirmado',
      phone: '(51) 97777-9012',
    },
  ]);

  const handleScheduleVisit = async () => {
    if (!selectedDate || !selectedTime || !clientName || !clientPhone || !propertyId) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        // Atualizar visita existente
        setUpcomingVisits(upcomingVisits.map(v => 
          v.id === editingId 
            ? {
                ...v,
                propertyTitle: propertyId,
                clientName,
                clientPhone,
                date: selectedDate,
                time: selectedTime,
              }
            : v
        ));
        alert('✅ Visita atualizada com sucesso!');
        setEditingId(null);
      } else {
        // Criar nova visita
        const newVisit: Visit = {
          id: Math.max(...upcomingVisits.map(v => v.id), 0) + 1,
          propertyTitle: propertyId,
          clientName,
          clientPhone,
          clientEmail,
          date: selectedDate,
          time: selectedTime,
          status: 'pendente',
          phone: clientPhone,
        };
        setUpcomingVisits([...upcomingVisits, newVisit]);
        alert('✅ Visita agendada com sucesso!');
      }

      // Limpar formulário
      setSelectedDate('');
      setSelectedTime('');
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setPropertyId('');
      setNotes('');
    } catch (error) {
      console.error('Erro ao agendar:', error);
      alert('❌ Erro ao agendar visita');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (visit: Visit) => {
    setEditingId(visit.id);
    setPropertyId(visit.propertyTitle);
    setClientName(visit.clientName);
    setClientPhone(visit.phone);
    setSelectedDate(visit.date);
    setSelectedTime(visit.time);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    setUpcomingVisits(upcomingVisits.filter(v => v.id !== id));
    setShowDeleteConfirm(null);
    alert('✅ Visita removida com sucesso!');
  };

  const handleCancel = () => {
    setEditingId(null);
    setSelectedDate('');
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setPropertyId('');
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Agendar Visita</h1>
          <p className="text-sm text-muted-foreground mt-1">Organize, edite e gerencie visitas de imóveis com clientes</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Novo Agendamento */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-montserrat font-bold text-foreground">
              {editingId ? 'Editar Agendamento' : 'Novo Agendamento'}
            </h2>
            {editingId && (
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                className="border-muted/50 hover:bg-muted/10 text-muted-foreground"
              >
                <X size={16} className="mr-1" />
                Cancelar
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Imóvel */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Imóvel *
              </label>
              <Input
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                placeholder="Selecione o imóvel"
                className="bg-muted/50 border-muted/50"
              />
            </div>

            {/* Cliente */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Nome do Cliente *
              </label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: João Silva"
                className="bg-muted/50 border-muted/50"
              />
            </div>

            {/* Contato */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Telefone *
              </label>
              <Input
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(51) 99999-1234"
                className="bg-muted/50 border-muted/50"
              />
            </div>
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Email
              </label>
              <Input
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="email@exemplo.com"
                className="bg-muted/50 border-muted/50"
                type="email"
              />
            </div>

            {/* Data e Hora */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                  Data *
                </label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-muted/50 border-muted/50"
                />
              </div>
              <div>
                <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                  Hora *
                </label>
                <Input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="bg-muted/50 border-muted/50"
                />
              </div>
            </div>

            {/* Observações */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Observações
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Cliente interessado em financiamento MCMV"
                className="w-full bg-muted/50 border border-muted/50 rounded-lg p-3 text-foreground placeholder-muted-foreground font-roboto text-sm resize-none"
                rows={3}
              />
            </div>

            {/* Botões */}
            <div className="flex gap-2">
              <Button
                onClick={handleScheduleVisit}
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    {editingId ? 'Atualizando...' : 'Agendando...'}
                  </>
                ) : (
                  <>
                    <Calendar size={18} className="mr-2" />
                    {editingId ? 'Atualizar Visita' : 'Agendar Visita'}
                  </>
                )}
              </Button>
              {editingId && (
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="border-muted/50 hover:bg-muted/10 text-muted-foreground font-roboto font-medium"
                >
                  Cancelar
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Próximas Visitas */}
        {upcomingVisits.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-montserrat font-bold text-foreground">Próximas Visitas ({upcomingVisits.length})</h2>
            <div className="space-y-2">
              {upcomingVisits.map((visit) => (
                <div
                  key={visit.id}
                  className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-4 hover:border-primary/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-montserrat font-bold text-foreground">{visit.propertyTitle}</h3>
                      <p className="text-sm text-muted-foreground font-roboto mt-1">
                        Cliente: {visit.clientName}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-roboto font-medium ${
                        visit.status === 'confirmado'
                          ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                          : 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-400'
                      }`}
                    >
                      {visit.status === 'confirmado' ? '✓ Confirmado' : '⏳ Pendente'}
                    </span>
                  </div>

                  {/* Detalhes */}
                  <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar size={14} />
                      <span className="font-roboto">{visit.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock size={14} />
                      <span className="font-roboto">{visit.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                      <Phone size={14} />
                      <span className="font-roboto">{visit.phone}</span>
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEdit(visit)}
                      variant="outline"
                      size="sm"
                      className="flex-1 border-primary/50 hover:bg-primary/10 text-primary font-roboto font-medium"
                    >
                      <Edit2 size={14} className="mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-accent/50 hover:bg-accent/10 text-accent font-roboto font-medium"
                    >
                      <MessageSquare size={14} className="mr-1" />
                      WhatsApp
                    </Button>
                    <Button
                      onClick={() => setShowDeleteConfirm(visit.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1 border-red-500/50 hover:bg-red-500/10 text-red-400 font-roboto font-medium"
                    >
                      <Trash2 size={14} className="mr-1" />
                      Deletar
                    </Button>
                  </div>

                  {/* Confirmação de Delete */}
                  {showDeleteConfirm === visit.id && (
                    <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-xs text-red-400 font-roboto mb-2">
                        Tem certeza que deseja deletar esta visita?
                      </p>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleDelete(visit.id)}
                          size="sm"
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white font-roboto font-medium"
                        >
                          Confirmar Delete
                        </Button>
                        <Button
                          onClick={() => setShowDeleteConfirm(null)}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-muted/50 hover:bg-muted/10 text-muted-foreground font-roboto font-medium"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="rounded-xl backdrop-blur-md bg-primary/10 border border-primary/30 p-4 space-y-2">
          <p className="text-sm font-montserrat font-bold text-primary">ℹ️ Dicas</p>
          <ul className="text-xs text-foreground/80 font-roboto space-y-1 list-disc list-inside">
            <li>Agende com antecedência para melhor organização</li>
            <li>Clique em "Editar" para alterar data, hora ou cliente</li>
            <li>Use "Deletar" para remover visitas que foram canceladas</li>
            <li>Confirme a visita 24h antes via WhatsApp</li>
            <li>Registre observações importantes sobre o cliente</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
