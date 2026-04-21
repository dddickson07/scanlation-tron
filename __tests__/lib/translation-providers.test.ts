import {
  MockTranslator,
  getTranslationProvider,
} from '@/lib/translation-providers';

describe('Translation Providers', () => {
  describe('MockTranslator', () => {
    it('should wrap text in translation brackets', async () => {
      const provider = new MockTranslator();
      const result = await provider.translate('안녕하세요');

      expect(result).toBeDefined();
      expect(result).toContain('[TRANSLATED:');
      expect(result).toContain('안녕하세요');
    });

    it('should handle empty text', async () => {
      const provider = new MockTranslator();
      const result = await provider.translate('');

      expect(result).toBe('');
    });

    it('should handle whitespace-only text', async () => {
      const provider = new MockTranslator();
      const result = await provider.translate('   ');

      expect(result).toBe('');
    });

    it('should translate multiple sentences', async () => {
      const provider = new MockTranslator();
      const text = '첫 번째 문장. 두 번째 문장.';
      const result = await provider.translate(text);

      expect(result).toContain('[TRANSLATED:');
      expect(result).toContain(text);
    });
  });

  describe('getTranslationProvider factory', () => {
    it('should return translation provider', () => {
      const provider = getTranslationProvider();
      expect(provider).toBeDefined();
      expect(provider.name).toBeDefined();
      expect(provider.translate).toBeDefined();
    });

    it('returned provider should have translate method', async () => {
      const provider = getTranslationProvider();
      expect(typeof provider.translate).toBe('function');
    });

    it('should handle default provider gracefully', async () => {
      const provider = getTranslationProvider();
      const result = await provider.translate('Test text');
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });

  describe('Provider consistency', () => {
    it('should translate consistently', async () => {
      const provider = new MockTranslator();
      const text = 'Sample text';
      const result1 = await provider.translate(text);
      const result2 = await provider.translate(text);

      expect(result1).toBe(result2);
    });

    it('should preserve original text in translation', async () => {
      const provider = new MockTranslator();
      const text = 'Preserve this';
      const result = await provider.translate(text);

      expect(result).toContain(text);
    });
  });
});
