import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { jobPosting } from '@/test/fixtures/job-posting';
import { JobDetailSidebar } from './JobDetailSidebar';

describe('JobDetailSidebar — the skills of the posting', () => {
  it('lists the required skills', () => {
    render(<JobDetailSidebar job={jobPosting(['React', 'NestJS'])} />);

    expect(screen.getByText('Kỹ năng yêu cầu')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('NestJS')).toBeInTheDocument();
  });

  it('has no skills block for a posting without skills', () => {
    render(<JobDetailSidebar job={jobPosting([])} />);

    expect(screen.queryByText('Kỹ năng yêu cầu')).toBeNull();
  });
});

describe('JobDetailSidebar — shared work-type labels and fallbacks', () => {
  it.each([
    ['onsite', 'Văn phòng'],
    ['remote', 'Remote'],
    ['hybrid', 'Hybrid'],
    ['unknown-location', 'unknown-location'],
    ['toString', 'toString'],
  ])('shows %s as %s', (locationType, label) => {
    render(<JobDetailSidebar job={{ ...jobPosting(), locationType }} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe('JobDetailSidebar — the company', () => {
  const department = { departmentId: 'dep-1', name: 'Kỹ thuật' };
  const organization = { name: 'Beta', industry: null, description: null, address: null, website: null };

  it('puts the company before the department', () => {
    render(<JobDetailSidebar job={{ ...jobPosting(), department, organization }} />);

    const company = screen.getByRole('heading', { name: 'Beta' });
    expect(company.compareDocumentPosition(screen.getByText('Kỹ thuật')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  // The web may be deployed before the API that sends the company.
  it('has no company card when the posting carries no company', () => {
    render(<JobDetailSidebar job={{ ...jobPosting(), department }} />);

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Thông tin chung']);
    expect(screen.getByText('Kỹ thuật')).toBeVisible();
  });
});
