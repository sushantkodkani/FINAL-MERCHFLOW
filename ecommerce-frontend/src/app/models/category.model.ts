export interface Category extends Record<string, unknown> {
  categoryId: number;
  categoryName: string;
  description: string;
  active: boolean;
}
