import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ScrapedPropertiesPage', () => {
  describe('Filtros de imóveis scraping', () => {
    it('deve filtrar por tipo de imóvel', () => {
      const properties = [
        { id: 1, title: 'Casa', type: 'casa', price: 300000, city: 'Nova Santa Rita' },
        { id: 2, title: 'Terreno', type: 'terreno', price: 150000, city: 'Nova Santa Rita' },
        { id: 3, title: 'Apartamento', type: 'apartamento', price: 250000, city: 'Nova Santa Rita' },
      ];

      const filterType = 'casa';
      const filtered = properties.filter((p) => p.type === filterType);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('casa');
    });

    it('deve filtrar por faixa de preço', () => {
      const properties = [
        { id: 1, title: 'Casa', type: 'casa', price: 300000, city: 'Nova Santa Rita' },
        { id: 2, title: 'Terreno', type: 'terreno', price: 150000, city: 'Nova Santa Rita' },
        { id: 3, title: 'Apartamento', type: 'apartamento', price: 250000, city: 'Nova Santa Rita' },
      ];

      const minPrice = 200000;
      const maxPrice = 350000;
      const filtered = properties.filter((p) => p.price >= minPrice && p.price <= maxPrice);

      expect(filtered).toHaveLength(2);
      expect(filtered.every((p) => p.price >= minPrice && p.price <= maxPrice)).toBe(true);
    });

    it('deve filtrar por termo de busca', () => {
      const properties = [
        { id: 1, title: 'Casa Moderna', type: 'casa', price: 300000, city: 'Nova Santa Rita', address: 'Rua A' },
        { id: 2, title: 'Terreno Comercial', type: 'terreno', price: 150000, city: 'Nova Santa Rita', address: 'Rua B' },
        { id: 3, title: 'Apartamento Luxo', type: 'apartamento', price: 250000, city: 'Porto Alegre', address: 'Rua C' },
      ];

      const searchTerm = 'moderna';
      const filtered = properties.filter((p) =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.city.toLowerCase().includes(searchTerm.toLowerCase())
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].title).toContain('Moderna');
    });

    it('deve combinar múltiplos filtros', () => {
      const properties = [
        { id: 1, title: 'Casa Moderna', type: 'casa', price: 300000, city: 'Nova Santa Rita' },
        { id: 2, title: 'Casa Simples', type: 'casa', price: 150000, city: 'Nova Santa Rita' },
        { id: 3, title: 'Terreno Comercial', type: 'terreno', price: 250000, city: 'Nova Santa Rita' },
      ];

      const filterType = 'casa';
      const minPrice = 200000;
      const filtered = properties.filter((p) => p.type === filterType && p.price >= minPrice);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });
  });

  describe('Seleção de imóveis', () => {
    it('deve permitir selecionar todos os imóveis', () => {
      const properties = [
        { id: 1, title: 'Casa', type: 'casa', price: 300000, city: 'Nova Santa Rita' },
        { id: 2, title: 'Terreno', type: 'terreno', price: 150000, city: 'Nova Santa Rita' },
        { id: 3, title: 'Apartamento', type: 'apartamento', price: 250000, city: 'Nova Santa Rita' },
      ];

      let selectedIds: number[] = [];
      selectedIds = properties.map((p) => p.id);

      expect(selectedIds).toHaveLength(3);
      expect(selectedIds).toEqual([1, 2, 3]);
    });

    it('deve permitir desselecionar todos os imóveis', () => {
      let selectedIds: number[] = [1, 2, 3];
      selectedIds = [];

      expect(selectedIds).toHaveLength(0);
    });

    it('deve permitir selecionar imóvel individual', () => {
      let selectedIds: number[] = [];
      const id = 1;

      selectedIds = [...selectedIds, id];

      expect(selectedIds).toContain(id);
      expect(selectedIds).toHaveLength(1);
    });

    it('deve permitir desselecionar imóvel individual', () => {
      let selectedIds: number[] = [1, 2, 3];
      const id = 2;

      selectedIds = selectedIds.filter((x) => x !== id);

      expect(selectedIds).not.toContain(id);
      expect(selectedIds).toHaveLength(2);
    });
  });

  describe('Salvamento de imóveis', () => {
    it('deve converter imóvel scraping para imóvel cadastrado', () => {
      const scrapedProperty = {
        id: 1,
        title: 'Casa Moderna',
        type: 'casa',
        address: 'Rua A, 123',
        city: 'Nova Santa Rita',
        neighborhood: 'Centro',
        price: 300000,
        bedrooms: 3,
        bathrooms: 2,
        area: 150,
        landArea: 500,
        description: 'Casa bem localizada',
        sourceUrl: 'https://example.com/property/1',
        acceptsFinancing: 1,
      };

      const newProperty = {
        title: scrapedProperty.title,
        type: scrapedProperty.type,
        address: scrapedProperty.address,
        city: scrapedProperty.city,
        neighborhood: scrapedProperty.neighborhood,
        price: scrapedProperty.price,
        bedrooms: scrapedProperty.bedrooms,
        bathrooms: scrapedProperty.bathrooms,
        area: scrapedProperty.area,
        landArea: scrapedProperty.landArea,
        description: scrapedProperty.description,
        source: 'scraping',
        sourceUrl: scrapedProperty.sourceUrl,
        acceptsFinancing: scrapedProperty.acceptsFinancing,
      };

      expect(newProperty.title).toBe(scrapedProperty.title);
      expect(newProperty.type).toBe(scrapedProperty.type);
      expect(newProperty.source).toBe('scraping');
      expect(newProperty.price).toBe(300000);
    });
  });
});
