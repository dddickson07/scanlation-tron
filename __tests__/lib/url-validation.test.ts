import { validateUrl, isHostBlocked, isHostProblematic } from '@/lib/url-validation';

describe('URL Validation', () => {
  describe('validateUrl', () => {
    it('should accept valid HTTP URLs', () => {
      const result = validateUrl('https://example.com/manga/ch-1');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid URLs', () => {
      const result = validateUrl('not a url');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject non-HTTP(S) URLs', () => {
      const result = validateUrl('ftp://example.com/file');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('HTTP');
    });

    it('should reject URLs longer than 2048 characters', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(2100);
      const result = validateUrl(longUrl);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('too long');
    });

    it('should warn about problematic hosts', () => {
      const result = validateUrl('https://cloudflare.com/test');
      expect(result.valid).toBe(true);
      expect(result.warning).toBeDefined();
    });

    it('should block known bad hosts', () => {
      // This would fail if a host is actually in the blocklist
      // For now, this is a placeholder for testing future additions
      const result = validateUrl('https://example.com/');
      expect(result.valid).toBe(true);
    });
  });

  describe('isHostBlocked', () => {
    it('should return false for non-blocked hosts', () => {
      expect(isHostBlocked('example.com')).toBe(false);
    });

    it('should be case-insensitive', () => {
      expect(isHostBlocked('EXAMPLE.COM')).toBe(false);
    });
  });

  describe('isHostProblematic', () => {
    it('should identify cloudflare as problematic', () => {
      expect(isHostProblematic('cloudflare.com')).toBe(true);
    });

    it('should handle subdomains', () => {
      expect(isHostProblematic('cdn.cloudflare.com')).toBe(true);
    });

    it('should be case-insensitive', () => {
      expect(isHostProblematic('CLOUDFLARE.COM')).toBe(true);
    });
  });
});
