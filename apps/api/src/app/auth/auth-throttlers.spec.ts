import { Reflector } from '@nestjs/core';
import {
  ThrottlerException,
  ThrottlerGuard,
  ThrottlerStorageService,
} from '@nestjs/throttler';
import { AuthController } from './auth.controller';
import { AUTH_THROTTLERS } from './auth-throttlers';

describe('auth rate limits', () => {
  let storage: ThrottlerStorageService;
  let guard: ThrottlerGuard;

  beforeEach(async () => {
    storage = new ThrottlerStorageService();
    guard = new ThrottlerGuard(
      { throttlers: AUTH_THROTTLERS },
      storage,
      new Reflector(),
    );
    await guard.onModuleInit();
  });

  afterEach(() => storage.onApplicationShutdown());

  const attempt = (
    route: 'login' | 'register' | 'forgotPassword',
    ip: string,
    email: unknown,
  ) =>
    guard.canActivate({
      getHandler: () => AuthController.prototype[route],
      getClass: () => AuthController,
      switchToHttp: () => ({
        getRequest: () => ({ ip, headers: {}, body: { email } }),
        getResponse: () => ({ header: jest.fn() }),
      }),
    } as any);

  const times = async (count: number, run: (index: number) => unknown) => {
    for (let index = 0; index < count; index++) await run(index);
  };

  it('blocks the sixth login to one account from one address', async () => {
    await times(5, () => attempt('login', '203.0.113.7', 'a@ats.test'));
    await expect(
      attempt('login', '203.0.113.7', 'a@ats.test'),
    ).rejects.toBeInstanceOf(ThrottlerException);
  });

  it('counts different spellings of an email as the same account', async () => {
    await times(5, () => attempt('login', '203.0.113.7', 'a@ats.test'));
    await expect(
      attempt('login', '203.0.113.7', ' A@ATS.test '),
    ).rejects.toBeInstanceOf(ThrottlerException);
  });

  it('keeps other accounts and other addresses able to log in', async () => {
    await times(5, () => attempt('login', '203.0.113.7', 'a@ats.test'));
    await expect(attempt('login', '203.0.113.7', 'b@ats.test')).resolves.toBe(
      true,
    );
    await expect(attempt('login', '203.0.113.8', 'a@ats.test')).resolves.toBe(
      true,
    );
  });

  it('blocks the 31st login from one address even when every account differs', async () => {
    await times(30, (i) => attempt('login', '203.0.113.7', `u${i}@ats.test`));
    await expect(
      attempt('login', '203.0.113.7', 'u30@ats.test'),
    ).rejects.toBeInstanceOf(ThrottlerException);
    await expect(attempt('login', '203.0.113.8', 'u30@ats.test')).resolves.toBe(
      true,
    );
  });

  it('accepts a body whose email is not a string, leaving the refusal to validation', async () => {
    await expect(attempt('login', '203.0.113.7', { $ne: '' })).resolves.toBe(
      true,
    );
    await expect(attempt('login', '203.0.113.7', undefined)).resolves.toBe(
      true,
    );
  });

  it('keeps the per-address limits of the other routes: 3 registrations, 5 password resets', async () => {
    await times(3, (i) => attempt('register', '203.0.113.7', `u${i}@ats.test`));
    await expect(
      attempt('register', '203.0.113.7', 'u3@ats.test'),
    ).rejects.toBeInstanceOf(ThrottlerException);

    await times(5, (i) =>
      attempt('forgotPassword', '203.0.113.7', `u${i}@ats.test`),
    );
    await expect(
      attempt('forgotPassword', '203.0.113.7', 'u5@ats.test'),
    ).rejects.toBeInstanceOf(ThrottlerException);
  });
});
