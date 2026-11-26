const DUMMYJSON_IMAGE_ROOT = 'https://cdn.dummyjson.com/product-images';

const keywordImages: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['mascara'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/essence-mascara-lash-princess/1.webp` },
  { keywords: ['eyeshadow', 'palette'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/eyeshadow-palette-with-mirror/1.webp` },
  { keywords: ['powder', 'canister'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/powder-canister/1.webp` },
  { keywords: ['lipstick'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/red-lipstick/1.webp` },
  { keywords: ['chair'], url: `${DUMMYJSON_IMAGE_ROOT}/furniture/knoll-saarinen-executive-conference-chair/1.webp` },
  { keywords: ['hub'], url: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85' },
  { keywords: ['mug', 'travel cup'], url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85' },
  { keywords: ['notebook', 'journal'], url: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85' },
];

export function resolveProductImageCandidates(
  sku?: string | null,
  productName?: string | null,
  categoryName?: string | null,
): string[] {
  const name = productName?.trim() ?? '';
  const normalized = `${sku ?? ''} ${name}`.toLowerCase();
  const candidates: string[] = [];
  const dummyJsonMatch = sku?.match(/^DUMMYJSON-(\d{4})$/i);

  if (dummyJsonMatch && name) {
    const productNumber = Number(dummyJsonMatch[1]);
    const category = dummyJsonCategory(productNumber);
    if (category) candidates.push(dummyJsonImage(category, name));
  }

  for (const entry of keywordImages) {
    if (entry.keywords.some((keyword) => normalized.includes(keyword))) candidates.push(entry.url);
  }

  const fallbackCategory = categoryName?.toLowerCase() ?? '';
  if (fallbackCategory.includes('beauty')) candidates.push(`${DUMMYJSON_IMAGE_ROOT}/beauty/essence-mascara-lash-princess/1.webp`);
  else if (fallbackCategory.includes('grocer')) candidates.push(`${DUMMYJSON_IMAGE_ROOT}/groceries/apple/1.webp`);
  else if (fallbackCategory.includes('office')) candidates.push('https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85');
  else if (fallbackCategory.includes('electronic')) candidates.push(`${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/amazon-echo-plus/1.webp`);
  else if (fallbackCategory.includes('home') || fallbackCategory.includes('kitchen')) candidates.push(`${DUMMYJSON_IMAGE_ROOT}/home-decoration/plant-pot/1.webp`);

  candidates.push(`${DUMMYJSON_IMAGE_ROOT}/home-decoration/plant-pot/1.webp`);
  return [...new Set(candidates)];
}

export function resolveSampleStudioPhoto(
  productName?: string | null,
  categoryName?: string | null,
  sku?: string | null,
): string {
  return resolveProductImageCandidates(sku, productName, categoryName)[0];
}

function dummyJsonCategory(productNumber: number): string | null {
  if (productNumber >= 1 && productNumber <= 5) return 'beauty';
  if (productNumber <= 10 && productNumber >= 6) return 'fragrances';
  if (productNumber <= 15 && productNumber >= 11) return 'furniture';
  if (productNumber <= 42 && productNumber >= 16) return 'groceries';
  if (productNumber <= 47 && productNumber >= 43) return 'home-decoration';
  if (productNumber <= 50 && productNumber >= 48) return 'kitchen-accessories';
  return null;
}

function dummyJsonImage(category: string, productName: string): string {
  const slug = productName.toLowerCase().trim().replace(/&/g, 'and').replace(/[\\/]+/g, '-').replace(/\s+/g, '-');
  return `${DUMMYJSON_IMAGE_ROOT}/${category}/${encodeURIComponent(slug).replace(/%2D/gi, '-')}/1.webp`;
}
