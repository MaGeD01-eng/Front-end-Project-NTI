import { Iproduct } from './iproduct';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface ApiResponseProduct extends ApiResponse<Iproduct[]> {
  productCount: number;
  results: number;
}
