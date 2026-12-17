// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { mayVisit, privatePaths } from './role-policy';

describe('mayVisit', () => {
  it('a candidate is blocked from /jobs/:id/compare', () => {
    expect(mayVisit('candidate', '/jobs/j/compare')).toBe(false);
    expect(mayVisit('recruiter', '/jobs/j/compare')).toBe(true);
  });

  it.each([['org_admin', true], ['admin', false], ['recruiter', false], ['candidate', false], [undefined, false]])(
    'company page for %s: %s',
    (role, allowed) => {
      expect(mayVisit(role, '/company-profile')).toBe(allowed);
    },
  );

  it('still requires a session for the company page', () => {
    expect(privatePaths).toContain('/company-profile');
  });
});
