import { describe, it, expect } from 'vitest';

/**
 * Testes de validação das credenciais configuradas
 * Verifica se as variáveis de ambiente estão definidas
 */

describe('Credentials Configuration', () => {
  describe('Firebase Credentials', () => {
    it('should have FIREBASE_PROJECT_ID configured', () => {
      expect(process.env.FIREBASE_PROJECT_ID).toBeDefined();
      expect(process.env.FIREBASE_PROJECT_ID).not.toBe('');
    });

    it('should have FIREBASE_CLIENT_EMAIL configured', () => {
      expect(process.env.FIREBASE_CLIENT_EMAIL).toBeDefined();
      expect(process.env.FIREBASE_CLIENT_EMAIL).not.toBe('');
    });

    it('should have FIREBASE_PRIVATE_KEY configured', () => {
      expect(process.env.FIREBASE_PRIVATE_KEY).toBeDefined();
      expect(process.env.FIREBASE_PRIVATE_KEY).not.toBe('');
    });
  });

  describe('Twilio Credentials', () => {
    it('should have TWILIO_ACCOUNT_SID configured', () => {
      expect(process.env.TWILIO_ACCOUNT_SID).toBeDefined();
      expect(process.env.TWILIO_ACCOUNT_SID).not.toBe('');
    });

    it('should have TWILIO_AUTH_TOKEN configured', () => {
      expect(process.env.TWILIO_AUTH_TOKEN).toBeDefined();
      expect(process.env.TWILIO_AUTH_TOKEN).not.toBe('');
    });

    it('should have TWILIO_WHATSAPP_NUMBER configured', () => {
      expect(process.env.TWILIO_WHATSAPP_NUMBER).toBeDefined();
      expect(process.env.TWILIO_WHATSAPP_NUMBER).not.toBe('');
    });
  });

  describe('Shotstack Credentials', () => {
    it('should have SHOTSTACK_API_KEY configured', () => {
      expect(process.env.SHOTSTACK_API_KEY).toBeDefined();
      expect(process.env.SHOTSTACK_API_KEY).not.toBe('');
    });
  });
});
