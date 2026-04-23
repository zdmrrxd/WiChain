import { UserRepository } from '../../domain/repositories/user.repository';
import { UserRole } from '../../domain/enums';
import { AppError } from '../../shared/errors';
import { LoginInput, LoginResult, RegisterInput } from './auth.dto';
import { toAuthUserDto } from './auth.mapper';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService
  ) {}

  async register(input: RegisterInput) {
    const email = input.email.toLowerCase();
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError('Email is already registered', 'EMAIL_ALREADY_EXISTS', 409);
    }

    const passwordHash = await this.passwordService.hash(input.password);
    const user = await this.userRepository.create({
      name: input.name,
      email,
      passwordHash,
      role: input.role
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString()
    };
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(input.email.toLowerCase());

    if (!user) {
      throw new AppError('Invalid email or password', 'INVALID_CREDENTIALS', 401);
    }

    const isPasswordValid = await this.passwordService.compare(input.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 'INVALID_CREDENTIALS', 401);
    }

    return this.buildLoginResult(user.id, user.email, user.role, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      walletAddress: user.walletAddress
    });
  }

  async refresh(refreshToken: string) {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);
    const user = await this.userRepository.findById(payload.sub);

    if (!user) {
      throw new AppError('User not found', 'USER_NOT_FOUND', 401);
    }

    return {
      accessToken: this.tokenService.signAccessToken({
        sub: user.id,
        email: user.email,
        role: user.role
      })
    };
  }

  async getMe(userId: string) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new AppError('User not found', 'USER_NOT_FOUND', 404);
    }

    return toAuthUserDto(user, true);
  }

  private buildLoginResult(
    userId: string,
    email: string,
    role: UserRole,
    user: LoginResult['user']
  ): LoginResult {
    const payload = {
      sub: userId,
      email,
      role
    };

    return {
      accessToken: this.tokenService.signAccessToken(payload),
      refreshToken: this.tokenService.signRefreshToken(payload),
      user
    };
  }
}
