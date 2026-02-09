export type DeliveryType = 'PICKUP' | 'DELIVERY';

export interface OrderDetailDto {
  id: string;
  userId: string;
  status: string;
  deliveryType: DeliveryType;

  storeId: string | null;
  deliveryAddress: {
    line1: string;
    reference?: string | null;
    city: string;
  } | null;

  pricing: {
    subtotal: number;
    discount: number;
    total: number;
    couponCode?: string | null;
  };

  createdAt: string | null; // ISO
  updatedAt: string | null; // ISO
}
