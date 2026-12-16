const DUMMYJSON_IMAGE_ROOT = 'https://cdn.dummyjson.com/product-images';

const keywordImages: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['mascara'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/essence-mascara-lash-princess/1.webp` },
  { keywords: ['eyeshadow', 'palette'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/eyeshadow-palette-with-mirror/1.webp` },
  { keywords: ['powder', 'canister'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/powder-canister/1.webp` },
  { keywords: ['lipstick'], url: `${DUMMYJSON_IMAGE_ROOT}/beauty/red-lipstick/1.webp` },
  { keywords: ['chair'], url: `${DUMMYJSON_IMAGE_ROOT}/furniture/knoll-saarinen-executive-conference-chair/1.webp` },
  { keywords: ['speaker'], url: `${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/apple-homepod-mini-cosmic-grey/1.webp` },
  { keywords: ['headphone'], url: `${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/apple-airpods-max-silver/1.webp` },
  { keywords: ['earbud'], url: `${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/apple-airpods/1.webp` },
  { keywords: ['charger'], url: `${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/apple-iphone-charger/1.webp` },
  { keywords: ['power bank'], url: `${DUMMYJSON_IMAGE_ROOT}/mobile-accessories/apple-magsafe-battery-pack/1.webp` },
  { keywords: ['desk lamp', 'table lamp'], url: `${DUMMYJSON_IMAGE_ROOT}/home-decoration/table-lamp/1.webp` },
  { keywords: ['planter', 'plant pot'], url: `${DUMMYJSON_IMAGE_ROOT}/home-decoration/plant-pot/1.webp` },
  { keywords: ['dinnerware', 'plate'], url: `${DUMMYJSON_IMAGE_ROOT}/kitchen-accessories/plate/1.webp` },
  { keywords: ['glass bottle'], url: `${DUMMYJSON_IMAGE_ROOT}/groceries/water/1.webp` },
  { keywords: ['cutting board'], url: `${DUMMYJSON_IMAGE_ROOT}/kitchen-accessories/chopping-board/1.webp` },
  { keywords: ['frying pan'], url: `${DUMMYJSON_IMAGE_ROOT}/kitchen-accessories/pan/1.webp` },
  { keywords: ['colander'], url: `${DUMMYJSON_IMAGE_ROOT}/kitchen-accessories/fine-mesh-strainer/1.webp` },
  { keywords: ['planner', 'sketchbook'], url: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85' },
  { keywords: ['document tray'], url: `${DUMMYJSON_IMAGE_ROOT}/kitchen-accessories/tray/1.webp` },
  { keywords: ['hub'], url: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85' },
  { keywords: ['mug', 'travel cup'], url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85' },
  { keywords: ['notebook', 'journal'], url: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85' },
];

export function resolveProductImageCandidates(
  sku?: string | null,
  productName?: string | null,
  _categoryName?: string | null,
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

  return [...new Set(candidates)];
}

export function resolveSampleStudioPhoto(
  productName?: string | null,
  categoryName?: string | null,
  sku?: string | null,
): string {
  return resolveProductImageCandidates(sku, productName, categoryName)[0] ?? '';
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
