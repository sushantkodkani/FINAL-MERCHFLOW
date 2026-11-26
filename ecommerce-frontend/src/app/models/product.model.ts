export interface Product extends Record<string, unknown> {
  productId: number;
  sku: string;
  productName: string;
  categoryId: number;
  categoryName?: string;
  category?: { categoryId: number; categoryName: string };
  unitPrice: number;
  stockQuantity: number;
  description: string;
  imageUrl?: string | null;
  active: boolean;
}
