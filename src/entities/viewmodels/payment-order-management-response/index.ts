import type { ISODateString } from "@/shared/types/iso-date-string";
import type { PaymentOrderStatus } from "@/entities/dtos/payment-order-management-request";

export interface PaymentOrderManagementSummaryResponse {
  id: number;
  paymentCode: string;
  buyerId: string;
  buyerName: string | null;
  buyerEmail: string | null;
  orderStatus: PaymentOrderStatus;
  subTotal: number;
  discountAmount: number;
  totalAmount: number;
  itemsCount: number;
  itemsComplete: boolean;
  createdAt: ISODateString;
  paidAt: ISODateString | null;
  expiredAt: ISODateString | null;
}

export interface PaymentOrderManagementListResponse {
  pageNumber: number;
  totalRecords: number;
  records: PaymentOrderManagementSummaryResponse[];
}

export interface PaymentOrderManagementProductResponse {
  itemType: 0 | 1;
  itemId: number;
  title: string;
  unitPrice: number | null;
}

export interface PaymentOrderManagementTransactionResponse {
  id: number;
  gatewayTransactionId: string;
  gateway: string | null;
  transferAmount: number;
  transferType: string | null;
  processStatus: string;
  referenceCode: string | null;
  content: string | null;
  transactionDate: ISODateString | null;
  processedAt: ISODateString | null;
}

export interface PaymentOrderManagementDetailResponse {
  order: PaymentOrderManagementSummaryResponse;
  voucherId: number | null;
  voucherCodeSnapshot: string | null;
  accountNumber: string | null;
  bankName: string | null;
  qrUrl: string | null;
  cancelledAt: ISODateString | null;
  items: PaymentOrderManagementProductResponse[];
  transactions: PaymentOrderManagementTransactionResponse[];
}

export interface InstructorPaymentOrderDetailResponse {
  id: number;
  paymentCode: string;
  orderStatus: PaymentOrderStatus;
  buyerName: string | null;
  createdAt: ISODateString;
  paidAt: ISODateString | null;
  items: PaymentOrderManagementProductResponse[];
}
