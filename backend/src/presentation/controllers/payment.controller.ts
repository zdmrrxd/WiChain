import { PaymentService } from '../../application/payments/payment.service';
import { EthersPaymentVerifier } from '../../infrastructure/blockchain/ethers-payment.verifier';
import { PrismaPackageRepository } from '../../infrastructure/repositories/prisma-package.repository';
import { PrismaPurchaseRepository } from '../../infrastructure/repositories/prisma-purchase.repository';
import { asyncHandler } from '../../shared/async-handler';
import { ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const paymentService = new PaymentService(
  new PrismaPackageRepository(),
  new PrismaPurchaseRepository(),
  new EthersPaymentVerifier()
);

export const preparePayment = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await paymentService.prepare({ id: authReq.user.sub }, req.body);
  return ok(res, result);
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await paymentService.verify({ id: authReq.user.sub }, req.body);
  return ok(res, result);
});
