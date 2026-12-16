/**
 * Callers whose `X-Forwarded-For` Express believes: only private addresses, i.e. the nginx
 * gateway and the web server on the same Docker network. `req.ip` is then the last address
 * in the chain that is not one of ours, so a visitor cannot pick their own address (and
 * escape the per-address rate limits) by sending the header themselves.
 */
export const TRUSTED_PROXIES = 'loopback, linklocal, uniquelocal';
