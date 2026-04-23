import { HotspotStatus, PaymentStatus } from '../../domain/enums';
import { PackageRepository } from '../../domain/repositories/package.repository';
import { PurchaseRepository } from '../../domain/repositories/purchase.repository';
import { env } from '../../infrastructure/config/env';
import { AppError } from '../../shared/errors';
import { PaymentActor, PaymentVerifier, PreparePaymentDto, VerifyPaymentDto } from './payment.dto';

const PAYMENT_EXPIRY_MINUTES = 15;

export class PaymentService {
  constructor(
    private readonly packageRepository: PackageRepository,
    private readonly purchaseRepository: PurchaseRepository,
    private readonly paymentVerifier: PaymentVerifier
  ) {}

  async prepare(actor: PaymentActor, input: PreparePaymentDto) {
    const pkg = await this.getPurchasablePackage(input.packageId);
    const expiresAt = new Date(Date.now() + PAYMENT_EXPIRY_MINUTES * 60 * 1000);
    const purchase = await this.purchaseRepository.createPending({
      userId: actor.id,
      packageId: input.packageId,
      expiresAt
    });

    return {
      paymentId: purchase.id,
      packageId: pkg.id,
      amount: pkg.priceNativeToken,
      currency: 'MON' as const,
      chainId: env.MONAD_CHAIN_ID,
      contractAddress: env.PAYMENT_CONTRACT_ADDRESS,
      recipientAddress: env.PAYMENT_CONTRACT_ADDRESS,
      paymentStatus: PaymentStatus.PENDING,
      expiresAt: purchase.expiresAt.toISOString()
    };
  }

  async verify(actor: PaymentActor, input: VerifyPaymentDto) {
    const pkg = await this.getPurchasablePackage(input.packageId);
    const existingPurchase = await this.purchaseRepository.findByTxHash(input.txHash);

    if (existingPurchase) {
      throw new AppError('Transaction has already been processed', 'DUPLICATE_TRANSACTION', 409);
    }

    const pendingPurchase = await this.purchaseRepository.findLatestPending(actor.id, input.packageId, new Date());

    if (!pendingPurchase) {
      throw new AppError('Pending payment not found or expired', 'PAYMENT_NOT_FOUND', 404);
    }

    const verification = await this.paymentVerifier.verify({
      txHash: input.txHash,
      expectedAmount: pkg.priceNativeToken,
      recipientAddress: env.PAYMENT_CONTRACT_ADDRESS,
      contractAddress: env.PAYMENT_CONTRACT_ADDRESS,
      chainId: env.MONAD_CHAIN_ID
    });

    if (!verification.confirmed) {
      await this.purchaseRepository.updateStatus(pendingPurchase.id, PaymentStatus.FAILED);
      throw new AppError(verification.failureMessage ?? 'Payment verification failed', verification.failureCode ?? 'TX_FAILED', 400);
    }

    const confirmedPurchase = await this.purchaseRepository.confirm({
      purchaseId: pendingPurchase.id,
      txHash: input.txHash
    });

    return {
      purchaseId: confirmedPurchase.id,
      paymentStatus: PaymentStatus.CONFIRMED,
      txHash: confirmedPurchase.txHash ?? input.txHash
    };
  }

  private async getPurchasablePackage(packageId: string) {
    const pkg = await this.packageRepository.findById(packageId);

    if (!pkg || pkg.hotspot.status === HotspotStatus.ARCHIVED) {
      throw new AppError('Resource not found', 'PACKAGE_NOT_FOUND', 404);
    }

    if (!pkg.isActive) {
      throw new AppError('Package is inactive', 'PACKAGE_INACTIVE', 409);
    }

    return pkg;
  }
}
