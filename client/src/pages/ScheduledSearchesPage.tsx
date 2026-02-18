import React, { useState } from 'react';
import { Plus, Trash2, Pause, Play, Clock, AlertCircle, CheckCircle, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';

/**
 * Página para gerenciar buscas agendadas
 * Permite criar, editar, pausar e deletar buscas automáticas
 */

interface ScheduledSearch {
  id: string;
  searchType: 'properties' | 'leads' | 'scraping';
  platform?: 'facebook' | 'instagram' | 'all';
  keywords: string[];
  cities: string[];
  frequency: 'daily' | 'weekly' | 'monthly';
  isActive: boolean;
  lastRun?: Date;
  nextRun: Date;
}

export default function ScheduledSearchesPage() {
  const [newSearch, setNewSearch] = useState({
    searchType: 'leads' as const,
    platform: 'all' as const,
    keywords: ['casa', 'terreno', 'sítio'],
    cities: ['nova santa rita'],
    frequency: 'daily' as const,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [newCity, setNewCity] = useState('');

  // Mock data - em produção, viriam do tRPC
  const [scheduledSearches, setScheduledSearches] = useState<ScheduledSearch[]>([
    {
      id: 'search_1',
      searchType: 'leads',
      platform: 'facebook',
      keywords: ['casa', 'terreno'],
      cities: ['nova santa rita'],
      frequency: 'daily',
      isActive: true,
      lastRun: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 horas atrás
      nextRun: new Date(Date.now() + 22 * 60 * 60 * 1000), // em 22 horas
    },
    {
      id: 'search_2',
      searchType: 'leads',
      platform: 'instagram',
      keywords: ['imóvel', 'sítio'],
      cities: ['nova santa rita', 'gravataí'],
      frequency: 'weekly',
      isActive: false,
      lastRun: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 dias atrás
      nextRun: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // em 6 dias
    },
  ]);

  const handleAddKeyword = () => {
    if (newKeyword.trim()) {
      setNewSearch({
        ...newSearch,
        keywords: [...newSearch.keywords, newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setNewSearch({
      ...newSearch,
      keywords: newSearch.keywords.filter((_, i) => i !== index),
    });
  };

  const handleAddCity = () => {
    if (newCity.trim()) {
      setNewSearch({
        ...newSearch,
        cities: [...newSearch.cities, newCity.trim()],
      });
      setNewCity('');
    }
  };

  const handleRemoveCity = (index: number) => {
    setNewSearch({
      ...newSearch,
      cities: newSearch.cities.filter((_, i) => i !== index),
    });
  };

  const handleCreateSearch = () => {
    if (newSearch.keywords.length === 0 || newSearch.cities.length === 0) {
      alert('Adicione pelo menos uma palavra-chave e uma cidade');
      return;
    }

    // Simular criação
    const search: ScheduledSearch = {
      id: `search_${Date.now()}`,
      ...newSearch,
      isActive: true,
      nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    setScheduledSearches([...scheduledSearches, search]);
    setShowForm(false);
    setNewSearch({
      searchType: 'leads',
      platform: 'all',
      keywords: ['casa', 'terreno', 'sítio'],
      cities: ['nova santa rita'],
      frequency: 'daily',
    });
  };

  const handleToggleActive = (id: string) => {
    setScheduledSearches(
      scheduledSearches.map((s) =>
        s.id === id ? { ...s, isActive: !s.isActive } : s
      )
    );
  };

  const handleDeleteSearch = (id: string) => {
    setScheduledSearches(scheduledSearches.filter((s) => s.id !== id));
  };

  const getFrequencyLabel = (freq: string) => {
    const labels: Record<string, string> = {
      daily: 'Diariamente',
      weekly: 'Semanalmente',
      monthly: 'Mensalmente',
    };
    return labels[freq] || freq;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('pt-BR');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-montserrat font-bold text-foreground">Buscas Agendadas</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie buscas automáticas em redes sociais
            </p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
          >
            <Plus size={18} className="mr-2" />
            Nova Busca
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Form */}
        {showForm && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
            <h2 className="text-lg font-montserrat font-bold text-foreground">Criar Nova Busca Agendada</h2>

            {/* Search Type */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                  Tipo de Busca
                </label>
                <select
                  value={newSearch.searchType}
                  onChange={(e) =>
                    setNewSearch({
                      ...newSearch,
                      searchType: e.target.value as any,
                    })
                  }
                  className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
                >
                  <option value="leads">Leads (Redes Sociais)</option>
                  <option value="properties">Imóveis</option>
                  <option value="scraping">Scraping</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                  Plataforma
                </label>
                <select
                  value={newSearch.platform}
                  onChange={(e) =>
                    setNewSearch({
                      ...newSearch,
                      platform: e.target.value as any,
                    })
                  }
                  className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
                >
                  <option value="all">Todas</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                  Frequência
                </label>
                <select
                  value={newSearch.frequency}
                  onChange={(e) =>
                    setNewSearch({
                      ...newSearch,
                      frequency: e.target.value as any,
                    })
                  }
                  className="w-full bg-muted/50 border border-muted/50 rounded-lg px-3 py-2 text-foreground"
                >
                  <option value="daily">Diariamente</option>
                  <option value="weekly">Semanalmente</option>
                  <option value="monthly">Mensalmente</option>
                </select>
              </div>
            </div>

            {/* Keywords */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Palavras-chave
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddKeyword()}
                  placeholder="Ex: casa, terreno, sítio"
                  className="bg-muted/50 border-muted/50"
                />
                <Button
                  onClick={handleAddKeyword}
                  variant="outline"
                  className="border-primary/50 hover:bg-primary/10 text-primary"
                >
                  Adicionar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {newSearch.keywords.map((keyword, index) => (
                  <div
                    key={index}
                    className="bg-primary/20 border border-primary/50 rounded-full px-3 py-1 flex items-center gap-2"
                  >
                    <span className="text-sm text-primary font-roboto">{keyword}</span>
                    <button
                      onClick={() => handleRemoveKeyword(index)}
                      className="text-primary/60 hover:text-primary transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Cities */}
            <div>
              <label className="text-sm font-roboto font-medium text-foreground block mb-2">
                Cidades
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddCity()}
                  placeholder="Ex: nova santa rita"
                  className="bg-muted/50 border-muted/50"
                />
                <Button
                  onClick={handleAddCity}
                  variant="outline"
                  className="border-primary/50 hover:bg-primary/10 text-primary"
                >
                  Adicionar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {newSearch.cities.map((city, index) => (
                  <div
                    key={index}
                    className="bg-accent/20 border border-accent/50 rounded-full px-3 py-1 flex items-center gap-2"
                  >
                    <span className="text-sm text-accent font-roboto">{city}</span>
                    <button
                      onClick={() => handleRemoveCity(index)}
                      className="text-accent/60 hover:text-accent transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleCreateSearch}
                className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
              >
                Criar Busca
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1 border-muted/50 hover:bg-muted/10"
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {/* Scheduled Searches List */}
        <div className="space-y-3">
          <h2 className="text-lg font-montserrat font-bold text-foreground">
            Buscas Ativas ({scheduledSearches.filter((s) => s.isActive).length})
          </h2>

          {scheduledSearches.length === 0 ? (
            <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-8 text-center">
              <Clock size={32} className="mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground font-roboto">
                Nenhuma busca agendada. Crie uma nova para começar!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scheduledSearches.map((search) => (
                <div
                  key={search.id}
                  className={`rounded-xl backdrop-blur-md border p-4 transition-all ${
                    search.isActive
                      ? 'bg-white/10 border-white/20'
                      : 'bg-white/5 border-white/10 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-montserrat font-bold text-foreground">
                          {search.searchType === 'leads' ? '🔍 Leads' : '🏠 Imóveis'} -{' '}
                          {search.platform === 'all'
                            ? 'Todas as plataformas'
                            : search.platform === 'facebook'
                            ? 'Facebook'
                            : 'Instagram'}
                        </h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-roboto ${
                            search.isActive
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {search.isActive ? '● Ativo' : '● Pausado'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground font-roboto">Palavras-chave:</p>
                          <p className="text-foreground font-roboto">
                            {search.keywords.join(', ')}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground font-roboto">Cidades:</p>
                          <p className="text-foreground font-roboto">
                            {search.cities.join(', ')}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground font-roboto">Frequência:</p>
                          <p className="text-foreground font-roboto">
                            {getFrequencyLabel(search.frequency)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground font-roboto">Próxima execução:</p>
                          <p className="text-foreground font-roboto">
                            {formatDate(search.nextRun)}
                          </p>
                        </div>
                      </div>

                      {search.lastRun && (
                        <p className="text-xs text-muted-foreground font-roboto">
                          Última execução: {formatDate(search.lastRun)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        onClick={() => handleToggleActive(search.id)}
                        size="sm"
                        variant="outline"
                        className={`${
                          search.isActive
                            ? 'border-yellow-500/50 hover:bg-yellow-500/10 text-yellow-400'
                            : 'border-green-500/50 hover:bg-green-500/10 text-green-400'
                        }`}
                      >
                        {search.isActive ? (
                          <>
                            <Pause size={16} className="mr-1" />
                            Pausar
                          </>
                        ) : (
                          <>
                            <Play size={16} className="mr-1" />
                            Retomar
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => handleDeleteSearch(search.id)}
                        size="sm"
                        variant="outline"
                        className="border-red-500/50 hover:bg-red-500/10 text-red-400"
                      >
                        <Trash2 size={16} className="mr-1" />
                        Deletar
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
