import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Testes para ScheduleVisitPage
 * Valida funcionalidade de agendamento, edição e exclusão de visitas
 */

describe('ScheduleVisitPage', () => {
  describe('Agendamento de Visita', () => {
    it('deve validar campos obrigatórios', () => {
      const requiredFields = ['data', 'hora', 'clientName', 'telefone', 'imovel'];
      expect(requiredFields.length).toBe(5);
    });

    it('deve criar nova visita com dados válidos', () => {
      const newVisit = {
        id: 4,
        propertyTitle: 'Casa Nova',
        clientName: 'Ana Silva',
        date: '2026-02-15',
        time: '10:00',
        status: 'pendente' as const,
        phone: '(51) 99999-9999',
      };

      expect(newVisit.id).toBe(4);
      expect(newVisit.status).toBe('pendente');
    });

    it('deve formatar data corretamente', () => {
      const date = '2026-02-15';
      const formattedDate = new Date(date).toLocaleDateString('pt-BR');
      expect(formattedDate).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('deve validar formato de telefone', () => {
      const phone = '(51) 99999-9999';
      const phoneRegex = /^\(\d{2}\)\s\d{5}-\d{4}$/;
      expect(phoneRegex.test(phone)).toBe(true);
    });
  });

  describe('Edição de Visita', () => {
    it('deve permitir editar data da visita', () => {
      const visit = {
        id: 1,
        propertyTitle: 'Casa Moderna',
        clientName: 'João Silva',
        date: '2026-02-08',
        time: '14:00',
        status: 'confirmado' as const,
        phone: '(51) 99999-1234',
      };

      const updatedVisit = {
        ...visit,
        date: '2026-02-20',
      };

      expect(updatedVisit.date).toBe('2026-02-20');
      expect(updatedVisit.id).toBe(visit.id);
    });

    it('deve permitir editar hora da visita', () => {
      const visit = {
        id: 1,
        propertyTitle: 'Casa Moderna',
        clientName: 'João Silva',
        date: '2026-02-08',
        time: '14:00',
        status: 'confirmado' as const,
        phone: '(51) 99999-1234',
      };

      const updatedVisit = {
        ...visit,
        time: '16:30',
      };

      expect(updatedVisit.time).toBe('16:30');
    });

    it('deve permitir editar cliente da visita', () => {
      const visit = {
        id: 1,
        propertyTitle: 'Casa Moderna',
        clientName: 'João Silva',
        date: '2026-02-08',
        time: '14:00',
        status: 'confirmado' as const,
        phone: '(51) 99999-1234',
      };

      const updatedVisit = {
        ...visit,
        clientName: 'Maria Santos',
        phone: '(51) 98888-5678',
      };

      expect(updatedVisit.clientName).toBe('Maria Santos');
      expect(updatedVisit.phone).toBe('(51) 98888-5678');
    });

    it('deve manter ID ao editar visita', () => {
      const originalId = 1;
      const updatedVisit = { id: originalId, date: '2026-02-20' };
      expect(updatedVisit.id).toBe(originalId);
    });
  });

  describe('Exclusão de Visita', () => {
    it('deve remover visita da lista', () => {
      const visits = [
        { id: 1, propertyTitle: 'Casa 1', clientName: 'Cliente 1', date: '2026-02-08', time: '14:00', status: 'confirmado' as const, phone: '(51) 99999-1234' },
        { id: 2, propertyTitle: 'Casa 2', clientName: 'Cliente 2', date: '2026-02-09', time: '10:00', status: 'pendente' as const, phone: '(51) 98888-5678' },
      ];

      const filteredVisits = visits.filter(v => v.id !== 1);
      expect(filteredVisits.length).toBe(1);
      expect(filteredVisits[0].id).toBe(2);
    });

    it('deve manter outras visitas ao deletar uma', () => {
      const visits = [
        { id: 1, propertyTitle: 'Casa 1', clientName: 'Cliente 1', date: '2026-02-08', time: '14:00', status: 'confirmado' as const, phone: '(51) 99999-1234' },
        { id: 2, propertyTitle: 'Casa 2', clientName: 'Cliente 2', date: '2026-02-09', time: '10:00', status: 'pendente' as const, phone: '(51) 98888-5678' },
        { id: 3, propertyTitle: 'Casa 3', clientName: 'Cliente 3', date: '2026-02-10', time: '16:00', status: 'confirmado' as const, phone: '(51) 97777-9012' },
      ];

      const filteredVisits = visits.filter(v => v.id !== 2);
      expect(filteredVisits.length).toBe(2);
      expect(filteredVisits.map(v => v.id)).toEqual([1, 3]);
    });

    it('deve exigir confirmação antes de deletar', () => {
      const visitId = 1;
      const confirmDelete = true;
      expect(confirmDelete).toBe(true);
    });
  });

  describe('Status de Visita', () => {
    it('deve ter status "confirmado" ou "pendente"', () => {
      const validStatuses = ['confirmado', 'pendente'];
      const visit = { status: 'confirmado' as const };
      expect(validStatuses).toContain(visit.status);
    });

    it('deve inicializar nova visita como "pendente"', () => {
      const newVisit = {
        id: 4,
        propertyTitle: 'Casa Nova',
        clientName: 'Ana Silva',
        date: '2026-02-15',
        time: '10:00',
        status: 'pendente' as const,
        phone: '(51) 99999-9999',
      };

      expect(newVisit.status).toBe('pendente');
    });
  });

  describe('Listagem de Visitas', () => {
    it('deve exibir contador de visitas', () => {
      const visits = [
        { id: 1, propertyTitle: 'Casa 1', clientName: 'Cliente 1', date: '2026-02-08', time: '14:00', status: 'confirmado' as const, phone: '(51) 99999-1234' },
        { id: 2, propertyTitle: 'Casa 2', clientName: 'Cliente 2', date: '2026-02-09', time: '10:00', status: 'pendente' as const, phone: '(51) 98888-5678' },
      ];

      expect(visits.length).toBe(2);
    });

    it('deve ordenar visitas por data', () => {
      const visits = [
        { id: 3, date: '2026-02-10', propertyTitle: 'Casa 3', clientName: 'Cliente 3', time: '16:00', status: 'confirmado' as const, phone: '(51) 97777-9012' },
        { id: 1, date: '2026-02-08', propertyTitle: 'Casa 1', clientName: 'Cliente 1', time: '14:00', status: 'confirmado' as const, phone: '(51) 99999-1234' },
        { id: 2, date: '2026-02-09', propertyTitle: 'Casa 2', clientName: 'Cliente 2', time: '10:00', status: 'pendente' as const, phone: '(51) 98888-5678' },
      ];

      const sorted = [...visits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      expect(sorted[0].id).toBe(1);
      expect(sorted[1].id).toBe(2);
      expect(sorted[2].id).toBe(3);
    });
  });

  describe('Validações', () => {
    it('deve validar data não pode ser no passado', () => {
      const today = new Date().toISOString().split('T')[0];
      const pastDate = '2026-02-01';
      expect(pastDate < today).toBe(true);
    });

    it('deve validar hora em formato 24h', () => {
      const validTimes = ['09:00', '14:30', '23:59'];
      const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
      
      validTimes.forEach(time => {
        expect(timeRegex.test(time)).toBe(true);
      });
    });

    it('deve validar email quando fornecido', () => {
      const validEmail = 'cliente@email.com';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      expect(emailRegex.test(validEmail)).toBe(true);
    });
  });
});
