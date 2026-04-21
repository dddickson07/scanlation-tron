/**
 * Translation Provider Interface and Implementations
 * Supports DeepL, LibreTranslate, and Mock provider
 */

export interface TranslationResult {
  original: string;
  translated: string;
  sourceLanguage: string;
  targetLanguage: string;
  provider: string;
  timestamp: number;
}

export interface TranslationProvider {
  name: string;
  translate(text: string): Promise<string>;
}

/**
 * DeepL Translation Provider
 * Requires DEEPL_API_KEY environment variable
 */
export class DeepLTranslator implements TranslationProvider {
  name = 'deepl';
  private apiKey: string;
  private apiUrl = 'https://api-free.deepl.com/v1/translate';

  constructor() {
    this.apiKey = process.env.DEEPL_API_KEY || '';
    if (!this.apiKey) {
      throw new Error(
        'DEEPL_API_KEY environment variable not set. DeepL provider cannot be initialized.'
      );
    }
  }

  async translate(text: string): Promise<string> {
    if (!text || text.trim().length === 0) {
      return '';
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `DeepL-Auth-Key ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: [text],
          source_language: 'KO',
          target_language: 'EN',
        }),
      });

      if (!response.ok) {
        throw new Error(`DeepL API error: ${response.status}`);
      }

      const data = await response.json();
      const translations = (data.translations || []) as Array<{ text: string }>;
      return translations[0]?.text || text;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unknown translation error';
      throw new Error(`DeepL translation failed: ${msg}`);
    }
  }
}

/**
 * LibreTranslate Provider
 * Requires LIBRETRANSLATE_URL environment variable (e.g., http://localhost:5000)
 */
export class LibreTranslator implements TranslationProvider {
  name = 'libre';
  private apiUrl: string;
  private apiKey: string;

  constructor() {
    this.apiUrl = (process.env.LIBRETRANSLATE_URL || 'http://localhost:5000').replace(/\/$/, '');
    this.apiKey = process.env.LIBRETRANSLATE_API_KEY || '';
  }

  async translate(text: string): Promise<string> {
    if (!text || text.trim().length === 0) {
      return '';
    }

    try {
      const body: Record<string, any> = {
        q: text,
        source: 'ko',
        target: 'en',
      };

      if (this.apiKey) {
        body.api_key = this.apiKey;
      }

      const response = await fetch(`${this.apiUrl}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`LibreTranslate API error: ${response.status}`);
      }

      const data = await response.json();
      return data.translatedText || text;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unknown translation error';
      throw new Error(`LibreTranslate translation failed: ${msg}`);
    }
  }
}

/**
 * Mock Translator for development/testing
 * Returns [TRANSLATED: {original text}] to allow testing without API keys
 */
export class MockTranslator implements TranslationProvider {
  name = 'mock';

  async translate(text: string): Promise<string> {
    if (!text || text.trim().length === 0) {
      return '';
    }
    // Simulate translation by wrapping in brackets
    return `[TRANSLATED: ${text}]`;
  }
}

/**
 * Factory function to get translation provider based on environment
 */
export function getTranslationProvider(): TranslationProvider {
  const provider = process.env.TRANSLATION_PROVIDER || 'mock';

  try {
    switch (provider) {
      case 'deepl':
        return new DeepLTranslator();
      case 'libre':
        return new LibreTranslator();
      case 'mock':
      default:
        return new MockTranslator();
    }
  } catch (error) {
    // If provider initialization fails, fall back to mock
    console.warn(`Failed to initialize ${provider} provider, falling back to mock:`, error);
    return new MockTranslator();
  }
}
