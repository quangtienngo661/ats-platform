import * as bcrypt from 'bcrypt';
import { UserRole, UserStatus } from '@ats-platform/database';
import { AuthService } from './auth.service';
import {
  createJwtMock,
  createPrismaMock,
  createPrismaTransactionMock,
  createQueueMock,
  createRedisMock,
  mockRequest,
  mockResponse,
} from '../../test-utils/unit-test-helpers';

jest.mock('bcrypt', () => ({
  hashSync: jest.fn(),
  compareSync: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let prisma: ReturnType<typeof createPrismaMock>;
  let jwt: ReturnType<typeof createJwtMock>;
  let redis: ReturnType<typeof createRedisMock>;
  let queue: ReturnType<typeof createQueueMock>;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    prisma = createPrismaMock();
    jwt = createJwtMock();
    redis = createRedisMock();
    queue = createQueueMock();
    service = new AuthService(
      prisma as any,
      jwt as any,
      redis as any,
      queue as any,
    );
    (bcrypt.hashSync as jest.Mock).mockReturnValue('hashed');
    (bcrypt.compareSync as jest.Mock).mockReturnValue(true);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('logs in verified users and stores a hashed refresh token', async () => {
    prisma.user.findUnique.mockResolvedValue({
      userId: 'user-1',
      email: 'a@test.com',
      passwordHash: 'hash',
      emailVerified: true,
      role: UserRole.candidate,
      fullName: 'Alice',
      status: UserStatus.active,
    });
    jwt.signAsync
      .mockResolvedValueOnce('access')
      .mockResolvedValueOnce('refresh');
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-1' });

    await expect(
      service.login({ email: 'a@test.com', password: 'secret' }),
    ).resolves.toEqual({
      accessToken: 'access',
      refreshToken: 'refresh',
      refreshTokenId: 'rt-1',
    });

    expect(prisma.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'user-1',
          tokenHash: 'hashed',
          revoked: false,
        }),
      }),
    );
    expect(jwt.signAsync.mock.calls).toEqual([
      [{ typ: 'access', userId: 'user-1', role: 'candidate', fullName: 'Alice' }],
      [
        { typ: 'refresh', userId: 'user-1', role: 'candidate', fullName: 'Alice' },
        { expiresIn: '7d' },
      ],
    ]);
  });

  it('rejects login for a deactivated account', async () => {
    prisma.user.findUnique.mockResolvedValue({
      userId: 'user-1',
      email: 'a@test.com',
      passwordHash: 'hash',
      emailVerified: true,
      role: UserRole.candidate,
      fullName: 'Alice',
      status: UserStatus.inactive,
    });

    await expect(
      service.login({ email: 'a@test.com', password: 'secret' }),
    ).rejects.toThrow('vô hiệu hóa');
    expect(prisma.refreshToken.create).not.toHaveBeenCalled();
  });

  it('rejects a refresh token whose account has been deactivated', async () => {
    jwt.verifyAsync.mockResolvedValue({
      typ: 'refresh',
      userId: 'user-1',
      role: 'candidate',
      fullName: 'Alice',
    });
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: 'user-1',
      tokenHash: 'hash',
      revoked: false,
      expiresAt: new Date(Date.now() + 60_000),
    });
    prisma.user.findUnique.mockResolvedValue({
      userId: 'user-1',
      role: UserRole.candidate,
      fullName: 'Alice',
      status: UserStatus.inactive,
    });

    await expect(
      service.refreshToken(
        mockRequest({}, { refreshToken: 'rt-1.old-refresh' }),
        mockResponse(),
      ),
    ).rejects.toThrow('vô hiệu hóa');
    expect(prisma.refreshToken.create).not.toHaveBeenCalled();
  });

  it('rejects bad credentials and unverified emails', async () => {
    await expect(service.login({ email: '', password: '' })).rejects.toThrow(
      'email',
    );

    prisma.user.findUnique.mockResolvedValue({
      passwordHash: 'hash',
      emailVerified: false,
      email: 'a@test.com',
    });
    await expect(
      service.login({ email: 'a@test.com', password: 'secret' }),
    ).rejects.toThrow('EMAIL_NOT_VERIFIED');
  });

  it('registers a new candidate user and queues verification email', async () => {
    const tx = createPrismaTransactionMock();
    prisma.user.findUnique.mockResolvedValue(null);
    tx.user.create.mockResolvedValue({ userId: 'user-1', email: 'a@test.com' });
    prisma.$transaction.mockImplementation((callback: any) => callback(tx));

    await expect(
      service.register({
        email: 'a@test.com',
        password: 'secret',
        fullName: 'Alice',
      }),
    ).resolves.toEqual({ userId: 'user-1', email: 'a@test.com' });

    expect(tx.candidate.create).toHaveBeenCalledWith({
      data: { userId: 'user-1' },
    });
    expect(queue.add).toHaveBeenCalledWith(
      'send-register-verification-email',
      expect.objectContaining({
        email: 'a@test.com',
        link: expect.stringContaining('/auth/verify-email'),
      }),
      expect.any(Object),
    );
  });

  it('verifies email tokens and cleans Redis keys', async () => {
    redis.get.mockResolvedValue('user-1');
    prisma.user.findUnique.mockResolvedValue({
      userId: 'user-1',
      emailVerified: false,
    });
    prisma.user.update.mockResolvedValue({
      userId: 'user-1',
      emailVerified: true,
    });

    await expect(service.verifyEmail('token', 'verify')).resolves.toEqual(
      expect.objectContaining({
        redirectUrl: expect.stringContaining('verification-success'),
      }),
    );

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      data: { emailVerified: true },
    });
    expect(redis.del).toHaveBeenCalledTimes(2);
  });

  it('rotates a valid refresh token and sets the new cookie', async () => {
    jwt.verifyAsync.mockResolvedValue({
      typ: 'refresh',
      userId: 'user-1',
      role: 'candidate',
      fullName: 'Alice',
    });
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: 'user-1',
      tokenHash: 'hash',
      revoked: false,
      expiresAt: new Date(Date.now() + 60_000),
    });
    prisma.user.findUnique.mockResolvedValue({
      userId: 'user-1',
      role: UserRole.candidate,
      fullName: 'Alice',
      status: UserStatus.active,
    });
    jwt.signAsync
      .mockResolvedValueOnce('new-access')
      .mockResolvedValueOnce('new-refresh');
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-2' });
    const res = mockResponse();

    await expect(
      service.refreshToken(
        mockRequest({}, { refreshToken: 'rt-1.old-refresh' }),
        res,
      ),
    ).resolves.toBe('new-access');

    expect(prisma.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'rt-1' },
      data: { revoked: true },
    });
    expect(res.cookie).toHaveBeenCalledWith(
      'refreshToken',
      'rt-2.new-refresh',
      expect.any(Object),
    );
    expect(jwt.signAsync.mock.calls).toEqual([
      [{ typ: 'access', userId: 'user-1', role: 'candidate', fullName: 'Alice' }],
      [
        { typ: 'refresh', userId: 'user-1', role: 'candidate', fullName: 'Alice' },
        { expiresIn: '7d' },
      ],
    ]);
  });

  it.each([['access'], [undefined]])(
    'refuses to renew a session from a token of type %s',
    async (typ) => {
      jwt.verifyAsync.mockResolvedValue({
        typ,
        userId: 'user-1',
        role: 'candidate',
        fullName: 'Alice',
      });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-1',
        userId: 'user-1',
        tokenHash: 'hash',
        revoked: false,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.user.findUnique.mockResolvedValue({
        userId: 'user-1',
        role: UserRole.candidate,
        fullName: 'Alice',
        status: UserStatus.active,
      });
      prisma.refreshToken.create.mockResolvedValue({ id: 'rt-2' });

      await expect(
        service.refreshToken(
          mockRequest({}, { refreshToken: 'rt-1.token' }),
          mockResponse(),
        ),
      ).rejects.toThrow('Refresh token không hợp lệ');
      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    },
  );

  it('logs out by revoking a matching token and clearing the cookie', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      tokenHash: 'hash',
      revoked: false,
    });
    const res = mockResponse();

    await service.logout(mockRequest({}, { refreshToken: 'rt-1.token' }), res);

    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { id: 'rt-1', revoked: false },
      data: { revoked: true },
    });
    expect(res.clearCookie).toHaveBeenCalledWith(
      'refreshToken',
      expect.any(Object),
    );
  });

  it('resets password and revokes all refresh tokens for the user', async () => {
    const tx = createPrismaTransactionMock();
    redis.get.mockResolvedValue('user-1');
    prisma.user.findUnique.mockResolvedValue({ userId: 'user-1' });
    prisma.$transaction.mockImplementation((callback: any) => callback(tx));
    const res = mockResponse();

    await service.resetPassword('token', 'new-password', mockRequest(), res);

    expect(tx.user.update).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      data: { passwordHash: 'hashed' },
    });
    expect(tx.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', revoked: false },
      data: { revoked: true },
    });
    expect(res.clearCookie).toHaveBeenCalled();
  });

  describe('email verification link', () => {
    const savedEnv = { ...process.env };

    afterEach(() => {
      process.env = { ...savedEnv };
    });

    async function linkSentWith(env: Record<string, string | undefined>) {
      for (const [key, value] of Object.entries(env)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      let Service!: typeof AuthService;
      jest.isolateModules(() => {
        Service = require('./auth.service').AuthService;
      });
      const isolated = new Service(
        prisma as any,
        jwt as any,
        redis as any,
        queue as any,
      );
      prisma.user.findUnique.mockResolvedValue({
        userId: 'user-1',
        email: 'a@test.com',
      });

      await isolated.forgotPassword('a@test.com');

      return (queue.add as jest.Mock).mock.calls[0][1].link as string;
    }

    it('points at API_BASE_URL in development, not a hard-coded host', async () => {
      const link = await linkSentWith({
        NODE_ENV: 'development',
        API_BASE_URL: 'http://localhost:55000/api',
        CLIENT_URL: 'http://localhost:3001',
      });

      expect(link).toMatch(
        /^http:\/\/localhost:55000\/api\/auth\/verify-email\?type=reset&token=[0-9a-f]{64}$/,
      );
    });

    it('strips a trailing slash from API_BASE_URL', async () => {
      const link = await linkSentWith({
        NODE_ENV: 'production',
        API_BASE_URL: 'http://localhost:5000/api/',
        CLIENT_URL: 'https://ats.example.com',
      });

      expect(link).toMatch(/^http:\/\/localhost:5000\/api\/auth\/verify-email\?type=reset&/);
    });

    // Empty rather than deleted: dotenv refills a deleted variable from the repo's .env on reload.
    it('falls back to CLIENT_URL when API_BASE_URL is empty, as behind nginx in production', async () => {
      const link = await linkSentWith({
        NODE_ENV: 'production',
        API_BASE_URL: '',
        CLIENT_URL: 'https://ats.example.com/',
      });

      expect(link).toMatch(/^https:\/\/ats\.example\.com\/api\/auth\/verify-email\?type=reset&token=[0-9a-f]{64}$/);
    });
  });
});
