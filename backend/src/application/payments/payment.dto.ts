import { PaymentStatus } from '../../domain/enums';

export type PreparePaymentDto = {
  packageId: string;
};

export type VerifyPaymentDto = {
  packageId: string;
  txHash: string;
};

export type PaymentActor = {
  id: string;
};

export type PreparedPaymentDto = {
  paymentId: string;
  packageId: string;
  amount: string;
  currency: 'MON';
  chainId: number;
  contractAddress: string;
  recipientAddress: string;
  paymentStatus: PaymentStatus.PENDING;
  expiresAt: string;
};

export type VerifiedPaymentDto = {
  purchaseId: string;
  paymentStatus: PaymentStatus.CONFIRMED;
  txHash: string;
};

export type PaymentVerificationInput = {
  txHash: string;
  expectedAmount: string;
  recipientAddress: string;
  contractAddress: string;
  chainId: number;
};

export type PaymentVerificationResult = {
  confirmed: boolean;
  failureCode?: string;
  failureMessage?: string;
};

export interface PaymentVerifier {
  verify(input: PaymentVerificationInput): Promise<PaymentVerificationResult>;
}
