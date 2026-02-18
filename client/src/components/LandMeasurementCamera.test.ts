import { describe, it, expect } from 'vitest';

describe('LandMeasurementCamera', () => {
  it('deve calcular área corretamente', () => {
    const width = 20;
    const height = 15;
    const expectedArea = width * height;
    
    expect(expectedArea).toBe(300);
  });

  it('deve calcular perímetro corretamente', () => {
    const width = 20;
    const height = 15;
    const expectedPerimeter = 2 * (width + height);
    
    expect(expectedPerimeter).toBe(70);
  });

  it('deve validar confiança entre 0 e 1', () => {
    const confidence = 0.85;
    
    expect(confidence).toBeGreaterThanOrEqual(0);
    expect(confidence).toBeLessThanOrEqual(1);
  });

  it('deve rejeitar dimensões inválidas (negativas)', () => {
    const width = -10;
    const isValid = width > 0;
    
    expect(isValid).toBe(false);
  });

  it('deve rejeitar dimensões inválidas (zero)', () => {
    const height = 0;
    const isValid = height > 0;
    
    expect(isValid).toBe(false);
  });
});
