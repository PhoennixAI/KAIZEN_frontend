import { describe, expect, it } from 'vitest';
import { toAssetUrl } from './assetUrl';

describe('toAssetUrl', () => {
  it.each([null, undefined, ''])('returns null for %j', (input) => {
    expect(toAssetUrl(input)).toBeNull();
  });

  it('keeps backend upload paths same-origin so the Next.js rewrite proxies them', () => {
    expect(toAssetUrl('/uploads/avatar-1.png')).toBe('/uploads/avatar-1.png');
  });

  it('adds a leading slash to bare paths', () => {
    expect(toAssetUrl('uploads/avatar-1.png')).toBe('/uploads/avatar-1.png');
  });

  it.each([
    'https://cdn.example.com/a.png',
    'http://localhost:3002/uploads/a.png',
    'HTTPS://CDN.EXAMPLE.COM/A.PNG',
    '//cdn.example.com/a.png',
    'data:image/png;base64,AAAA',
    'blob:http://localhost:3000/1234',
  ])('passes absolute, data and blob URLs through: %s', (url) => {
    expect(toAssetUrl(url)).toBe(url);
  });

  it('does not mangle hosts that contain "/api" (old replace bug)', () => {
    expect(toAssetUrl('https://api.kaizen.com/uploads/a.png')).toBe('https://api.kaizen.com/uploads/a.png');
  });

  it('never yields an executable javascript: URL', () => {
    expect(toAssetUrl('javascript:alert(1)')).toBe('/javascript:alert(1)');
  });
});
