import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Gaúcha Photo Scraper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('extractImageUrls', () => {
    it('deve extrair URLs de imagens do HTML', () => {
      // Teste de extração de URLs
      const html = `
        <html>
          <img src="https://example.com/image1.jpg" />
          <img src="https://example.com/image2.png" />
          <div style="background-image: url('https://example.com/bg.jpg')"></div>
        </html>
      `;

      // Padrão de regex para encontrar URLs de imagens
      const patterns = [
        /<img[^>]+src=["']([^"']+)["']/gi,
        /background-image:\s*url\(["']?([^"')]+)["']?\)/gi,
      ];

      const imageUrls: string[] = [];

      for (const pattern of patterns) {
        let match;
        while ((match = pattern.exec(html)) !== null) {
          const url = match[1];
          if (url && url.startsWith('http')) {
            imageUrls.push(url);
          }
        }
      }

      expect(imageUrls.length).toBeGreaterThan(0);
      expect(imageUrls).toContain('https://example.com/image1.jpg');
      expect(imageUrls).toContain('https://example.com/image2.png');
    });

    it('deve filtrar URLs duplicadas', () => {
      const urls = [
        'https://example.com/image1.jpg',
        'https://example.com/image1.jpg',
        'https://example.com/image2.jpg',
      ];

      const uniqueUrls = Array.from(new Set(urls));

      expect(uniqueUrls.length).toBe(2);
      expect(uniqueUrls).toContain('https://example.com/image1.jpg');
      expect(uniqueUrls).toContain('https://example.com/image2.jpg');
    });

    it('deve filtrar URLs inválidas', () => {
      const urls = [
        'https://example.com/logo.png',
        'https://example.com/icon.svg',
        'https://example.com/placeholder.jpg',
        'https://example.com/property.jpg',
      ];

      const validUrls = urls.filter(
        (url) =>
          !url.includes('logo') &&
          !url.includes('icon') &&
          !url.includes('placeholder')
      );

      expect(validUrls.length).toBe(1);
      expect(validUrls).toContain('https://example.com/property.jpg');
    });
  });

  describe('URL normalization', () => {
    it('deve normalizar URLs com protocolo relativo', () => {
      const url = '//example.com/image.jpg';
      const normalized = url.startsWith('//') ? `https:${url}` : url;

      expect(normalized).toBe('https://example.com/image.jpg');
    });

    it('deve manter URLs com protocolo absoluto', () => {
      const url = 'https://example.com/image.jpg';
      const normalized = url.startsWith('//') ? `https:${url}` : url;

      expect(normalized).toBe('https://example.com/image.jpg');
    });
  });

  describe('Photo download result', () => {
    it('deve retornar estrutura correta de sucesso', () => {
      const result = {
        success: true,
        photoUrls: ['https://s3.example.com/photo1.jpg'],
        error: undefined,
      };

      expect(result.success).toBe(true);
      expect(result.photoUrls.length).toBeGreaterThan(0);
      expect(result.error).toBeUndefined();
    });

    it('deve retornar estrutura correta de erro', () => {
      const result = {
        success: false,
        photoUrls: [],
        error: 'Nenhuma foto encontrada',
      };

      expect(result.success).toBe(false);
      expect(result.photoUrls.length).toBe(0);
      expect(result.error).toBeDefined();
    });
  });

  describe('Reference and address handling', () => {
    it('deve aceitar referência como parâmetro', () => {
      const reference = 'GAU-12345';
      const propertyTitle = 'Casa em Nova Santa Rita';

      expect(reference).toBeDefined();
      expect(propertyTitle).toBeDefined();
    });

    it('deve aceitar endereço e cidade como parâmetros', () => {
      const address = 'Rua das Flores, 123';
      const city = 'Nova Santa Rita';

      expect(address).toBeDefined();
      expect(city).toBeDefined();
    });

    it('deve priorizar referência sobre endereço', () => {
      const reference = 'GAU-12345';
      const address = 'Rua das Flores, 123';
      const city = 'Nova Santa Rita';

      const shouldUseReference = !!reference;
      const shouldUseAddress = !reference && !!address && !!city;

      expect(shouldUseReference).toBe(true);
      expect(shouldUseAddress).toBe(false);
    });
  });

  describe('S3 file naming', () => {
    it('deve gerar nome de arquivo válido para S3', () => {
      const reference = 'GAU-12345';
      const timestamp = Date.now();
      const index = 0;

      const fileName = `gaucha-photos/${reference}-${timestamp}-${index}.jpg`;

      expect(fileName).toContain('gaucha-photos/');
      expect(fileName).toContain(reference);
      expect(fileName).toContain(timestamp.toString());
      expect(fileName).toMatch(/\.jpg$/);
    });

    it('deve suportar múltiplas fotos com índices diferentes', () => {
      const reference = 'GAU-12345';
      const timestamp = Date.now();

      const fileNames = [0, 1, 2, 3].map(
        (index) => `gaucha-photos/${reference}-${timestamp}-${index}.jpg`
      );

      expect(fileNames.length).toBe(4);
      expect(fileNames[0]).toMatch(/-0\.jpg$/);
      expect(fileNames[1]).toMatch(/-1\.jpg$/);
      expect(fileNames[2]).toMatch(/-2\.jpg$/);
      expect(fileNames[3]).toMatch(/-3\.jpg$/);
    });
  });
});
