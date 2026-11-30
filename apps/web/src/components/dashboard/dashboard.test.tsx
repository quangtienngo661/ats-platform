import { cloneElement, type ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ApplicationsTrendChart from './ApplicationsTrendChart';
import DashboardKpiCards from './DashboardKpiCards';
import OpenJobsList from './OpenJobsList';
import RecentCandidates from './RecentCandidates';

vi.mock('recharts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: ({ children }: { children: ReactElement<{ width?: number; height?: number }> }) =>
    cloneElement(children, { width: 600, height: 220 }),
}));

beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: true,
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('DashboardKpiCards', () => {
  it('shows each label with its exact value', () => {
    render(<DashboardKpiCards totals={{ applications: 1526, openJobs: 7, hired: 3, averageDaysToHire: 12.5 }} />);
    expect(screen.getByText('Đơn ứng tuyển trong kỳ').parentElement).toHaveTextContent('1.526');
    expect(screen.getByText('Tin đang tuyển').parentElement).toHaveTextContent('7');
    expect(screen.getByText('Đã tuyển trong kỳ').parentElement).toHaveTextContent('3');
    // A mean keeps its decimal, written the Vietnamese way.
    expect(screen.getByText('Số ngày tuyển trung bình').parentElement).toHaveTextContent('12,5');
  });

  it('shows a dash when nobody was hired in the period', () => {
    render(<DashboardKpiCards totals={{ applications: 0, openJobs: 0, hired: 0, averageDaysToHire: null }} />);
    expect(screen.getByText('Số ngày tuyển trung bình').parentElement).toHaveTextContent('—');
  });
});

describe('lists', () => {
  it('shows the open jobs empty state', () => {
    render(<OpenJobsList jobs={[]} />);
    expect(screen.getByText('Chưa có tin đang tuyển')).toBeInTheDocument();
  });

  it('shows the recent candidates empty state', () => {
    render(<RecentCandidates applications={[]} />);
    expect(screen.getByText('Chưa có ứng viên mới')).toBeInTheDocument();
  });

  const recent = (overrides: Partial<{ jobTitle: string; status: string }> = {}) => ({
    applicationId: 'a1',
    jobId: 'j1',
    jobTitle: 'Backend Engineer',
    candidateName: 'Nguyễn Văn An',
    status: 'interview',
    appliedAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  });

  it('links a recent candidate row to its application with a status chip', () => {
    render(<RecentCandidates applications={[recent()]} />);
    const link = screen.getByRole('link', { name: /Nguyễn Văn An/ });
    expect(link).toHaveAttribute('href', '/jobs/j1/candidates/a1');
    expect(link).toHaveTextContent('Phỏng vấn');
  });

  // Task 33: a 120-character job title was cut with an ellipsis and no way to read the rest.
  it('gives a truncated recent candidate job title its full text as a title', () => {
    const title = 'Chuyên viên phân tích dữ liệu cao cấp phụ trách hệ thống báo cáo tài chính và quản trị rủi ro khu vực Đông Nam Á';
    render(<RecentCandidates applications={[recent({ jobTitle: title, status: 'applied' })]} />);
    expect(screen.getByText(title)).toHaveAttribute('title', title);
  });
});

describe('ApplicationsTrendChart', () => {
  it('colours the gradient through style, not an SVG attribute holding var()', () => {
    const { container } = render(
      <ApplicationsTrendChart subtitle="30 ngày gần nhất" data={[{ month: 'T10', value: 2 }, { month: 'T11', value: 5 }]} />,
    );
    const stops = container.querySelector('linearGradient')?.querySelectorAll('stop') ?? [];
    expect(stops).toHaveLength(2);
    stops.forEach((stop) => {
      expect(stop.getAttribute('style')).toContain('var(--accent)');
      expect(stop.hasAttribute('stop-color')).toBe(false);
    });
  });

  it('colours the line and the fill area per curve, not through a shared style', () => {
    const { container } = render(
      <ApplicationsTrendChart subtitle="30 ngày gần nhất" data={[{ month: 'T10', value: 2 }, { month: 'T11', value: 5 }]} />,
    );
    const line = container.querySelector('.recharts-area-curve');
    const area = container.querySelector('.recharts-area-area');
    expect([line, area]).not.toContain(null);
    expect(line?.getAttribute('stroke')).toBe('rgb(var(--accent))');
    expect(line?.getAttribute('style') ?? '').not.toContain('fill:');
    expect(area?.getAttribute('style') ?? '').not.toContain('stroke:');
  });

  it('gives each chart its own gradient id and fills its area from that gradient', () => {
    const data = [{ month: 'T10', value: 2 }, { month: 'T11', value: 5 }];
    const { container } = render(
      <>
        <ApplicationsTrendChart subtitle="30 ngày gần nhất" data={data} />
        <ApplicationsTrendChart subtitle="30 ngày gần nhất" data={data} />
      </>,
    );
    const gradients = [...container.querySelectorAll('linearGradient')];
    const areas = [...container.querySelectorAll('.recharts-area-area')];
    expect(gradients).toHaveLength(2);
    expect(areas).toHaveLength(2);
    const ids = gradients.map((g) => g.id);
    expect(new Set(ids).size).toBe(2);
    // A colon (React's useId) or any other CSS-special character would break url(#…).
    for (const id of ids) expect(id).toMatch(/^[A-Za-z][\w-]*$/);
    expect(areas.map((a) => a.getAttribute('fill'))).toEqual(ids.map((id) => `url(#${id})`));
  });
});
