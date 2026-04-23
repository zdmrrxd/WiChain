import { Router } from 'express';
import { preparePayment, verifyPayment } from '../controllers/payment.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { preparePaymentSchema, verifyPaymentSchema } from '../validations/payment.validation';

export const paymentRouter = Router();

paymentRouter.post('/prepare', authMiddleware, validate({ body: preparePaymentSchema }), preparePayment);
paymentRouter.post('/verify', authMiddleware, validate({ body: verifyPaymentSchema }), verifyPayment);
