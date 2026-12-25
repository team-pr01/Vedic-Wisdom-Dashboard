
export type TProduct = {
  _id: string;
  name: string;
  category: string;
  description: string;
  imageUrls: string[];
  rating?: number;
  soldCount?: number;
  priceCurrency: string;
  basePrice: number;
  discountedPrice?: number;
  totalClicks?: number;
  status : "pending" | "approved" | "rejected";
  addedBy: string;
  createdAt?: string;
  updatedAt?: string;
};