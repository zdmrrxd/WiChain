import { UserRepository } from '../../domain/repositories/user.repository';
import { AppError } from '../../shared/errors';
import { ConnectWalletDto, WalletActor } from './wallet.dto';

export class WalletService {
  constructor(private readonly userRepository: UserRepository) {}

  async connect(actor: WalletActor, input: ConnectWalletDto) {
    const walletAddress = input.walletAddress.toLowerCase();
    const existingUser = await this.userRepository.findByWalletAddress(walletAddress);

    if (existingUser && existingUser.id !== actor.id) {
      throw new AppError('Wallet address is already connected to another user', 'WALLET_ALREADY_CONNECTED', 409);
    }

    const user = await this.userRepository.updateWalletAddress(actor.id, walletAddress);

    return {
      walletAddress: user.walletAddress
    };
  }
}
