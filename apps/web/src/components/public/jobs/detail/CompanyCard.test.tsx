import type { IPublicOrganization } from '@ats-platform/types';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CompanyCard } from './CompanyCard';

const onlyName: IPublicOrganization = {
  name: 'Beta', industry: null, description: null, address: null, website: null,
};

describe('CompanyCard', () => {
  it('shows the company’s details', () => {
    render(
      <CompanyCard
        organization={{
          name: 'Beta',
          industry: 'Công nghệ thông tin',
          description: 'Phát triển phần mềm bán hàng.',
          address: '1 Lê Lợi, Quận 1, TP.HCM',
          website: 'https://congty.vn/tuyen-dung',
        }}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Beta' })).toBeVisible();
    expect(screen.getByText('Công nghệ thông tin')).toBeVisible();
    expect(screen.getByText('Phát triển phần mềm bán hàng.')).toBeVisible();
    expect(screen.getByText('1 Lê Lợi, Quận 1, TP.HCM')).toBeVisible();
    const link = screen.getByRole('link', { name: 'congty.vn' });
    expect(link).toHaveAttribute('href', 'https://congty.vn/tuyen-dung');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  });

  it('shows only the name when nothing else is filled in', () => {
    const { container } = render(<CompanyCard organization={onlyName} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Beta' })).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    // "B" is the avatar's initial.
    expect(container).toHaveTextContent(/^B?Beta$/);
  });

  it.each(['https://\u200dabc.vn', 'javascript:alert(1)', 'congty.vn'])(
    'leaves out the website %s instead of failing',
    (website) => {
      render(<CompanyCard organization={{ ...onlyName, website }} />);

      expect(screen.getByRole('heading', { level: 2, name: 'Beta' })).toBeVisible();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    },
  );

  it('shows HTML in the description as text', () => {
    const { container } = render(<CompanyCard organization={{ ...onlyName, description: '<b>Beta</b>' }} />);

    expect(screen.getByText('<b>Beta</b>')).toBeVisible();
    expect(container.querySelector('b')).toBeNull();
  });
});
