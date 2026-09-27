import type { ISODateString } from "@/shared/types/iso-date-string";

export interface PaymentHistoryProductResponse {
  itemType: 0 | 1;
  itemId: number;
  title: string;
}

export interface PaymentHistoryOrderResponse {
  id: number;
  paymentCode: string;
  subTotal: number;
  discountAmount: number;
  totalAmount: number;
  orderStatus: string;
  createdAt: ISODateString;
  paidAt: ISODateString | null;
  expiredAt: ISODateString | null;
  itemsComplete: boolean;
  items: PaymentHistoryProductResponse[];
}

export interface PaymentHistoryResponse {
  pageNumber: number;
  totalRecords: number;
  records: PaymentHistoryOrderResponse[];
}
