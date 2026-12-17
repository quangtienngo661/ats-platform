import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CompanySettingsPage from './page';

const mocks = vi.hoisted(() => ({
  getCurrentOrganizationAction: vi.fn(),
  notFound: vi.fn(() => { throw new Error('NEXT_NOT_FOUND'); }),
  cookies: new Map<string, string>(),
}));
vi.mock('@/servers/organizations/organizations.action', () => ({
  getCurrentOrganizationAction: mocks.getCurrentOrganizationAction,
  updateMyOrganizationAction: vi.fn(),
}));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (mocks.cookies.has(name) ? { name, value: mocks.cookies.get(name) } : undefined),
  }),
}));

beforeEach(() => {
  mocks.notFound.mockClear();
  mocks.cookies.clear();
  mocks.getCurrentOrganizationAction.mockResolvedValue({
    organizationId: 'org-1', name: 'Beta', slug: 'beta',
    taxCode: null, industry: null, description: null, address: null, phone: null, email: null, website: 'https://beta.vn',
  });
});

describe('CompanySettingsPage', () => {
  it('renders the form with the caller’s organization', async () => {
    render(await CompanySettingsPage());

    expect(screen.getByRole('textbox', { name: 'Tên công ty' })).toHaveValue('Beta');
    expect(screen.getByRole('textbox', { name: 'Website' })).toHaveValue('https://beta.vn');
  });

  it('answers not found when there is no organization', async () => {
    mocks.getCurrentOrganizationAction.mockResolvedValue(null);

    await expect(CompanySettingsPage()).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mocks.notFound).toHaveBeenCalledOnce();
  });

  it('renders the same form for the legacy interface', async () => {
    mocks.cookies.set('talentai-ui', 'legacy');

    render(await CompanySettingsPage());

    expect(screen.getByRole('heading', { level: 1, name: 'Thông tin công ty' })).toBeVisible();
    // getByRole also fails when there are two forms.
    expect(screen.getByRole('textbox', { name: 'Website' })).toHaveValue('https://beta.vn');
  });
});
