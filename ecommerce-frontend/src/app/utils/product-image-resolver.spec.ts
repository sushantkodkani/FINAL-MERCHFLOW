import { resolveProductImageCandidates, resolveSampleStudioPhoto } from './product-image-resolver';

describe('product image resolver', () => {
  it('resolves a DummyJSON product SKU to its product-specific studio photo', () => {
    expect(resolveProductImageCandidates('DUMMYJSON-0001', 'Essence Mascara Lash Princess')[0])
      .toBe('https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp');
  });

  it('uses a keyword photo when a product has no image URL', () => {
    expect(resolveProductImageCandidates('OFF-3001', 'Hardcover Notebook')[0])
      .toContain('images.unsplash.com/photo-1517842645767-c639042777db');
  });

  it('provides a usable sample photo for the product editor', () => {
    expect(resolveSampleStudioPhoto('Red Lipstick', 'Beauty and Personal Care'))
      .toBe('https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp');
  });
});
