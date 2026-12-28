import { resolveProductIllustration, resolveProductImageCandidates, resolveSampleStudioPhoto } from './product-image-resolver';

describe('product image resolver', () => {
  it('resolves a DummyJSON product SKU to its product-specific studio photo', () => {
    expect(resolveProductImageCandidates('DUMMYJSON-0001', 'Essence Mascara Lash Princess')[0])
      .toBe('https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp');
  });

  it('uses a keyword photo when a product has no image URL', () => {
    expect(resolveProductImageCandidates('OFF-3001', 'Hardcover Notebook')[0])
      .toContain('images.unsplash.com/photo-1517842645767-c639042777db');
  });

  it('uses a product-matched image instead of a category-wide fallback', () => {
    expect(resolveProductImageCandidates('DEMO-2026-001', 'Bluetooth Speaker', 'Electronics')[0])
      .toBe('https://cdn.dummyjson.com/product-images/mobile-accessories/apple-homepod-mini-cosmic-grey/1.webp');
  });

  it('does not show an unrelated image when no product match exists', () => {
    expect(resolveProductImageCandidates('DEMO-2026-050', 'Desktop Calculator', 'Office Supplies'))
      .toEqual([]);
    expect(resolveSampleStudioPhoto('Desktop Calculator', 'Office Supplies')).toBe('');
  });

  it('provides a usable sample photo for the product editor', () => {
    expect(resolveSampleStudioPhoto('Red Lipstick', 'Beauty and Personal Care'))
      .toBe('https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp');
  });

  it('chooses a product-specific illustration when a matching photo is not available', () => {
    expect(resolveProductIllustration('Wireless Keyboard', 'Electronics'))
      .toEqual({ icon: 'keyboard', theme: 'tech' });
    expect(resolveProductIllustration('Desktop Calculator', 'Office Supplies'))
      .toEqual({ icon: 'calculator', theme: 'office' });
    expect(resolveProductIllustration('USB Microphone', 'Audio & Accessories'))
      .toEqual({ icon: 'mic', theme: 'tech' });
  });
});
