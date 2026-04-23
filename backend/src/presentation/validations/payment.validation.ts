import { z } from 'zod';

const evmTxHashSchema = z.string().regex(/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash');

export const preparePaymentSchema = z.object({
  packageId: z.string().uuid()
});

export const verifyPaymentSchema = z.object({
  packageId: z.string().uuid(),
  txHash: evmTxHashSchema
});
