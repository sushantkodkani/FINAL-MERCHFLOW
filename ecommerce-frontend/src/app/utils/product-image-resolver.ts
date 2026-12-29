const DUMMYJSON_IMAGE_ROOT = 'https://cdn.dummyjson.com/product-images';
const UNSPLASH = 'https://images.unsplash.com';

const unsplashProductImages: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['insulated travel mug'], url: `${UNSPLASH}/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['french press coffee maker'], url: `${UNSPLASH}/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['usb-c webcam'], url: `${UNSPLASH}/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['4k webcam'], url: `${UNSPLASH}/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['bluetooth speaker'], url: `${UNSPLASH}/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['wireless keyboard'], url: `${UNSPLASH}/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['mechanical keyboard'], url: `${UNSPLASH}/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['portable ssd 1tb'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['noise-cancelling headphones'], url: `${UNSPLASH}/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['usb-c wall charger'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['20,000mah power bank'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['smart led bulb'], url: `${UNSPLASH}/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['wireless earbuds'], url: `${UNSPLASH}/photo-1606220588913-b3aacb4d2f9b?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['dual-port usb hub'], url: `${UNSPLASH}/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['wi-fi 6 router'], url: `${UNSPLASH}/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['usb microphone'], url: `${UNSPLASH}/photo-1590602846989-e995afaa8e25?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['portable monitor 15-inch'], url: `${UNSPLASH}/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['bluetooth tracker'], url: `${UNSPLASH}/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['65w gan charger'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['hdmi capture card'], url: `${UNSPLASH}/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['smart plug 2-pack'], url: `${UNSPLASH}/photo-1558444479-c5a9d1a2dca5?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['ceramic dinnerware set'], url: `${UNSPLASH}/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['borosilicate glass bottle'], url: `${UNSPLASH}/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['compact air fryer'], url: `${UNSPLASH}/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['cotton bath towel set'], url: `${UNSPLASH}/photo-1631049307264-da0ec9d80cfa?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['bamboo cutting board'], url: `${UNSPLASH}/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['electric gooseneck kettle'], url: `${UNSPLASH}/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['ceramic planter set'], url: `${UNSPLASH}/photo-1485955908688-59b55d5370fc?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['woven laundry basket'], url: `${UNSPLASH}/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['tabletop circulator fan'], url: `${UNSPLASH}/photo-1531988042231-d39a9cc12a9a?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['memory foam pillow'], url: `${UNSPLASH}/photo-1584100938117-e6c7588c1d9d?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['glass food storage set'], url: `${UNSPLASH}/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['insulated lunch bag'], url: `${UNSPLASH}/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['nonstick frying pan'], url: `${UNSPLASH}/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['reusable produce bags'], url: `${UNSPLASH}/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['burr coffee grinder'], url: `${UNSPLASH}/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['stainless steel colander'], url: `${UNSPLASH}/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['cotton sheet set'], url: `${UNSPLASH}/photo-1631049307264-da0ec9d80cfa?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['weekly desk planner'], url: `${UNSPLASH}/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['gel pen set'], url: `${UNSPLASH}/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['mesh file organizer'], url: `${UNSPLASH}/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['ergonomic wrist rest'], url: `${UNSPLASH}/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['adjustable laptop riser'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['perpetual desk calendar'], url: `${UNSPLASH}/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['magnetic dry-erase board'], url: `${UNSPLASH}/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['heavy-duty stapler'], url: `${UNSPLASH}/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['sticky note assortment'], url: `${UNSPLASH}/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['document tray set'], url: `${UNSPLASH}/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['a5 sketchbook'], url: `${UNSPLASH}/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['cable management kit'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['presentation pointer'], url: `${UNSPLASH}/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['paper shredder'], url: `${UNSPLASH}/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['desktop calculator'], url: `${UNSPLASH}/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['mouse'], url: `${UNSPLASH}/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['hub'], url: `${UNSPLASH}/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['keyboard'], url: `${UNSPLASH}/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['monitor', 'display'], url: `${UNSPLASH}/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['laptop', 'ssd', 'router', 'tracker', 'smart plug', 'capture card', 'cable management', 'pointer'], url: `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['headphone'], url: `${UNSPLASH}/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['desk lamp', 'table lamp'], url: `${UNSPLASH}/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['mug', 'travel cup'], url: `${UNSPLASH}/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['notebook', 'journal', 'planner', 'sketchbook', 'pen', 'file organizer', 'document tray', 'wrist rest', 'laptop riser', 'calendar', 'stapler', 'sticky note', 'shredder', 'dry-erase', 'calculator'], url: `${UNSPLASH}/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['planter', 'plant pot'], url: `${UNSPLASH}/photo-1485955908688-59b55d5370fc?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['pillow'], url: `${UNSPLASH}/photo-1584100938117-e6c7588c1d9d?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['coffee grinder'], url: `${UNSPLASH}/photo-1447933601403-0c6688c8c8c5?auto=format&fit=crop&w=1200&q=85` },
  { keywords: ['frying pan', 'air fryer', 'cutting board', 'colander', 'food storage', 'lunch bag', 'produce bag', 'kettle', 'bottle', 'dinnerware', 'coffee maker', 'french press'], url: `${UNSPLASH}/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85` },
];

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

export function resolveUnsplashProductImage(
  productName?: string | null,
  categoryName?: string | null,
): string {
  const normalized = productName?.toLowerCase().trim() ?? '';
  const match = unsplashProductImages.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword)),
  );
  if (match) return match.url;

  const category = categoryName?.toLowerCase() ?? '';
  if (category.includes('audio')) return `${UNSPLASH}/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85`;
  if (category.includes('office')) return `${UNSPLASH}/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=85`;
  if (category.includes('kitchen') || category.includes('appliance')) return `${UNSPLASH}/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=85`;
  if (category.includes('home')) return `${UNSPLASH}/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85`;
  return `${UNSPLASH}/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85`;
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
