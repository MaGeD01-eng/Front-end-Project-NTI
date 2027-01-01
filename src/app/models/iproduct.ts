export type ProductCategory = 'skincare' | 'makeup' | 'fragrance' | 'haircare';

export interface Iproduct {
  _id: string;
  name: string;
  slug?: string;
  price: number;
  category: ProductCategory;
  image: { url: string; public_id: string };
  description: string;
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
}
