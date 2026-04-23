import { Router } from 'express';
import { connectWallet } from '../controllers/wallet.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { connectWalletSchema } from '../validations/wallet.validation';

export const walletRouter = Router();

walletRouter.post('/connect', authMiddleware, validate({ body: connectWalletSchema }), connectWallet);
