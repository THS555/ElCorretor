import { describe, it, expect } from 'vitest';
import { parseKenloXLS, normalizeTipo } from './kenloImporter';
import * as XLSX from 'xlsx';

describe('Kenlo Importer', () => {
  describe('parseKenloXLS', () => {
    it('deve parsear arquivo XLS corretamente', () => {
      // Criar um arquivo XLS de teste
      const data = [
        {
          'Status': 'Ativo',
          'Referência': 'SO0062',
          'Tipo': 'Sobrado',
          'Finalidade': 'Residencial',
          'Endereço': 'Rua C, nº 98',
          'Compl.': 'Maria Jose, CAJU',
          'Bairro': 'Caju',
          'Edf. / Cond.': '',
          'Cidade': 'Nova Santa Rita',
          'R$ Venda': 260000,
          'R$ Locação': 0,
          'R$ Venda M²': 2063.49,
          'R$ Locação M²': 0,
          'R$ Cond.': 0,
          'R$ Iptu': 0,
          'Dormitórios': 3,
          'Suítes': 0,
          'Vagas': 0,
          'Data de cadastro': '06/02/2026',
          'Data de atualização': '06/02/2026',
          'Área total': 153,
          'Área': 126,
          'Fotos': 25,
          'Captador(es)': 'Dionata Greff',
          'Promotor(es)': '',
          'Indicador(es)': '',
          'Permuta por': '',
        },
      ];

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });

      const result = parseKenloXLS(buffer);

      expect(result).toHaveLength(1);
      expect(result[0].referencia).toBe('SO0062');
      expect(result[0].tipo).toBe('Sobrado');
      expect(result[0].endereco).toBe('Rua C, nº 98');
      expect(result[0].cidade).toBe('Nova Santa Rita');
      expect(result[0].venda).toBe(260000);
      expect(result[0].dormitorios).toBe(3);
      expect(result[0].area).toBe(126);
      expect(result[0].area_total).toBe(153);
    });

    it('deve retornar array vazio para arquivo vazio', () => {
      const ws = XLSX.utils.json_to_sheet([]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });

      const result = parseKenloXLS(buffer);

      expect(result).toHaveLength(0);
    });
  });

  describe('normalizeTipo', () => {
    it('deve normalizar tipo "Casa" para "casa"', () => {
      expect(normalizeTipo('Casa')).toBe('casa');
    });

    it('deve normalizar tipo "Sobrado" para "casa"', () => {
      expect(normalizeTipo('Sobrado')).toBe('casa');
    });

    it('deve normalizar tipo "Terreno" para "terreno"', () => {
      expect(normalizeTipo('Terreno')).toBe('terreno');
    });

    it('deve normalizar tipo "Apartamento" para "apartamento"', () => {
      expect(normalizeTipo('Apartamento')).toBe('apartamento');
    });

    it('deve normalizar tipo "Apto" para "apartamento"', () => {
      expect(normalizeTipo('Apto')).toBe('apartamento');
    });

    it('deve retornar "outro" para tipo desconhecido', () => {
      expect(normalizeTipo('Tipo Desconhecido')).toBe('outro');
    });
  });
});
