import express from 'express';
import { TRUSTED_PROXIES } from './trusted-proxies';

/** The address Express reports for a request, given the peer and the X-Forwarded-For it sent. */
const clientIp = (peer: string, forwardedFor?: string) => {
  const app = express();
  app.set('trust proxy', TRUSTED_PROXIES);
  const req = Object.create(app.request);
  req.app = app;
  req.headers = forwardedFor ? { 'x-forwarded-for': forwardedFor } : {};
  req.socket = { remoteAddress: peer };
  return req.ip;
};

describe('TRUSTED_PROXIES', () => {
  it('takes the visitor address that the gateway or the web server forwards', () => {
    expect(clientIp('172.18.0.5', '203.0.113.7')).toBe('203.0.113.7');
    expect(clientIp('::ffff:127.0.0.1', '203.0.113.7')).toBe('203.0.113.7');
  });

  it('ignores an address the visitor made up in front of the one the gateway added', () => {
    expect(clientIp('172.18.0.5', '198.51.100.1, 203.0.113.7')).toBe(
      '203.0.113.7',
    );
  });

  it('ignores the header of a caller reaching the API directly from the internet', () => {
    expect(clientIp('203.0.113.7', '198.51.100.1')).toBe('203.0.113.7');
  });

  it('falls back to the peer when nothing is forwarded', () => {
    expect(clientIp('172.18.0.5')).toBe('172.18.0.5');
  });
});
