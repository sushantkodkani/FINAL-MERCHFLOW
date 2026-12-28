const DUMMYJSON_IMAGE_ROOT = 'https://cdn.dummyjson.com/product-images';

const keywordImages: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['mouse'], url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=85' },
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

export interface ProductIllustration {
  icon: string;
  theme: 'tech' | 'home' | 'office' | 'kitchen' | 'neutral';
}

const productIllustrations: Array<{ keywords: string[]; icon: string; theme: ProductIllustration['theme'] }> = [
  { keywords: ['mouse'], icon: 'mouse3', theme: 'tech' },
  { keywords: ['hub', 'cable'], icon: 'usb-c', theme: 'tech' },
  { keywords: ['webcam', 'capture card'], icon: 'camera-video', theme: 'tech' },
  { keywords: ['keyboard'], icon: 'keyboard', theme: 'tech' },
  { keywords: ['ssd', 'storage drive'], icon: 'hdd-stack', theme: 'tech' },
  { keywords: ['headphone'], icon: 'headphones', theme: 'tech' },
  { keywords: ['earbud'], icon: 'earbuds', theme: 'tech' },
  { keywords: ['speaker'], icon: 'speaker', theme: 'tech' },
  { keywords: ['charger'], icon: 'lightning-charge', theme: 'tech' },
  { keywords: ['power bank', 'battery'], icon: 'battery-charging', theme: 'tech' },
  { keywords: ['smart led bulb', 'bulb'], icon: 'lightbulb', theme: 'home' },
  { keywords: ['router', 'wi-fi'], icon: 'wifi', theme: 'tech' },
  { keywords: ['microphone'], icon: 'mic', theme: 'tech' },
  { keywords: ['monitor', 'display'], icon: 'display', theme: 'tech' },
  { keywords: ['tracker'], icon: 'geo-alt', theme: 'tech' },
  { keywords: ['smart plug', 'plug'], icon: 'plug', theme: 'tech' },
  { keywords: ['pointer'], icon: 'cursor', theme: 'tech' },
  { keywords: ['calculator'], icon: 'calculator', theme: 'office' },
  { keywords: ['shredder'], icon: 'scissors', theme: 'office' },
  { keywords: ['stapler'], icon: 'paperclip', theme: 'office' },
  { keywords: ['sticky note'], icon: 'sticky', theme: 'office' },
  { keywords: ['calendar', 'planner'], icon: 'calendar3', theme: 'office' },
  { keywords: ['sketchbook', 'notebook'], icon: 'journal-richtext', theme: 'office' },
  { keywords: ['pen'], icon: 'pen', theme: 'office' },
  { keywords: ['file organizer', 'document tray', 'tray'], icon: 'inbox', theme: 'office' },
  { keywords: ['wrist rest'], icon: 'hand-index-thumb', theme: 'office' },
  { keywords: ['laptop riser'], icon: 'laptop', theme: 'office' },
  { keywords: ['coffee maker', 'coffee grinder', 'french press'], icon: 'cup-hot', theme: 'kitchen' },
  { keywords: ['mug', 'bottle', 'kettle'], icon: 'cup-hot', theme: 'kitchen' },
  { keywords: ['dinnerware', 'frying pan', 'air fryer'], icon: 'egg-fried', theme: 'kitchen' },
  { keywords: ['cutting board', 'colander'], icon: 'grid-3x3', theme: 'kitchen' },
  { keywords: ['food storage'], icon: 'boxes', theme: 'kitchen' },
  { keywords: ['produce bag', 'laundry basket'], icon: 'basket', theme: 'home' },
  { keywords: ['lunch bag'], icon: 'bag', theme: 'kitchen' },
  { keywords: ['towel'], icon: 'droplet', theme: 'home' },
  { keywords: ['sheet set'], icon: 'moon-stars', theme: 'home' },
  { keywords: ['pillow'], icon: 'cloud', theme: 'home' },
  { keywords: ['fan'], icon: 'fan', theme: 'home' },
  { keywords: ['lamp'], icon: 'lamp', theme: 'home' },
  { keywords: ['planter'], icon: 'flower1', theme: 'home' },
];

export function resolveProductIllustration(
  productName?: string | null,
  categoryName?: string | null,
): ProductIllustration {
  const name = productName?.toLowerCase() ?? '';
  const match = productIllustrations.find((entry) => entry.keywords.some((keyword) => name.includes(keyword)));
  if (match) return { icon: match.icon, theme: match.theme };

  const category = categoryName?.toLowerCase() ?? '';
  if (category.includes('electronic') || category.includes('audio')) return { icon: 'cpu', theme: 'tech' };
  if (category.includes('office')) return { icon: 'journal-text', theme: 'office' };
  if (category.includes('kitchen') || category.includes('appliance')) return { icon: 'cup-hot', theme: 'kitchen' };
  if (category.includes('home')) return { icon: 'house', theme: 'home' };
  return { icon: 'box-seam', theme: 'neutral' };
}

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
