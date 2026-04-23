import { WalletService } from '../../application/wallet/wallet.service';
import { PrismaUserRepository } from '../../infrastructure/repositories/prisma-user.repository';
import { asyncHandler } from '../../shared/async-handler';
import { ok } from '../../shared/http';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const walletService = new WalletService(new PrismaUserRepository());

export const connectWallet = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const result = await walletService.connect({ id: authReq.user.sub }, req.body);
  return ok(res, result);
});
