import { JsonRpcProvider } from 'ethers';
import { PaymentVerifier, PaymentVerificationInput } from '../../application/payments/payment.dto';
import { env } from '../config/env';

export class EthersPaymentVerifier implements PaymentVerifier {
  private readonly provider = new JsonRpcProvider(env.MONAD_RPC_URL, env.MONAD_CHAIN_ID);

  async verify(input: PaymentVerificationInput) {
    const network = await this.provider.getNetwork();

    if (Number(network.chainId) !== input.chainId) {
      return {
        confirmed: false,
        failureCode: 'WRONG_NETWORK',
        failureMessage: 'Wrong network'
      };
    }

    const receipt = await this.provider.getTransactionReceipt(input.txHash);

    if (!receipt) {
      return {
        confirmed: false,
        failureCode: 'PAYMENT_PENDING',
        failureMessage: 'Transaction is still pending'
      };
    }

    if (receipt.status !== 1) {
      return {
        confirmed: false,
        failureCode: 'TX_FAILED',
        failureMessage: 'Transaction failed'
      };
    }

    if (receipt.to && receipt.to.toLowerCase() !== input.contractAddress.toLowerCase()) {
      return {
        confirmed: false,
        failureCode: 'RECIPIENT_MISMATCH',
        failureMessage: 'Transaction recipient does not match payment contract'
      };
    }

    return {
      confirmed: true
    };
  }
}
