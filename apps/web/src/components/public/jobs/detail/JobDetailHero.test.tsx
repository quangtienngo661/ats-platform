import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { jobPosting } from '@/test/fixtures/job-posting';
import { JobDetailHero } from './JobDetailHero';

vi.mock('./ApplyButton', () => ({ ApplyButton: () => null }));

describe('JobDetailHero — the skills of the posting', () => {
  it('shows every skill of the posting', () => {
    render(<JobDetailHero job={jobPosting(['React', 'NestJS', 'SQL', 'Docker'])} isLoggedIn={false} available />);

    for (const name of ['React', 'NestJS', 'SQL', 'Docker']) expect(screen.getByText(name)).toBeInTheDocument();
  });

  it('shows no skill tags for a posting without skills', () => {
    render(<JobDetailHero job={jobPosting([])} isLoggedIn={false} available />);

    expect(screen.queryByText('React')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Backend Engineer' })).toBeInTheDocument();
  });
});

describe('JobDetailHero — shared work-type labels and fallbacks', () => {
  it.each([
    ['onsite', 'Văn phòng'],
    ['remote', 'Remote'],
    ['hybrid', 'Hybrid'],
    ['unknown-location', 'unknown-location'],
    ['toString', 'toString'],
  ])('shows %s as %s', (locationType, label) => {
    render(<JobDetailHero job={{ ...jobPosting(), locationType }} isLoggedIn={false} available />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe('JobDetailHero — the line under the title', () => {
  it.each([
    ['Beta', 'Kỹ thuật', 'Beta · Kỹ thuật'],
    ['Beta', undefined, 'Beta'],
    [undefined, 'Kỹ thuật', 'Kỹ thuật'],
  ])('company %s and department %s read "%s"', (company, department, line) => {
    render(
      <JobDetailHero
        job={{
          ...jobPosting(),
          organization: company
            ? { name: company, industry: null, description: null, address: null, website: null }
            : undefined,
          department: department ? { departmentId: 'dep-1', name: department } : undefined,
        }}
        isLoggedIn={false}
        available
      />,
    );

    expect(screen.getByText(line)).toBeVisible();
  });
});
