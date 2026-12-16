import { ThrottlerOptions } from '@nestjs/throttler';
import { AuthController } from './auth.controller';

/**
 * `default` covers every throttled route; login counts it per address AND email (see
 * `loginTracker`), so people sharing one address do not lock each other out.
 * `loginPerAddress` is the wider cap that still stops one address from trying many accounts.
 */
export const AUTH_THROTTLERS: ThrottlerOptions[] = [
  { ttl: 60000, limit: 5 },
  {
    name: 'loginPerAddress',
    ttl: 60000,
    limit: 30,
    skipIf: (context) =>
      context.getHandler() !== AuthController.prototype.login,
  },
];
