/**
 * The `typ` claim of our JWTs. Both kinds are signed with the same secret, so the claim is
 * what stops a refresh token (7 days, its signature still valid after logout) from being
 * accepted as an access token.
 */
export const TOKEN_TYPE = { access: 'access', refresh: 'refresh' } as const;
