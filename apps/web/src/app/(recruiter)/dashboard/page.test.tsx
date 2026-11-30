import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeTokenPayload } from '@/lib/decodeTokenPayload';
import { getAiCostAction, getRecruitmentAnalyticsAction } from '@/servers/analytics/analytics.action';
import { getJobPostingsAction } from '@/servers/job-postings/job-postings.action';
import HRDashboard from './page';

vi.mock('@/lib/ui-variant', () => ({ getUiVariant: async () => 'modern' }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => ({ value: 'token' }) }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/decodeTokenPayload', () => ({ decodeTokenPayload: vi.fn() }));
vi.mock('@/servers/analytics/analytics.action', () => ({
  getRecruitmentAnalyticsAction: vi.fn(),
  getAiCostAction: vi.fn(),
}));
vi.mock('@/servers/job-postings/job-postings.action', () => ({ getJobPostingsAction: vi.fn() }));
vi.mock('@/components/dashboard/ApplicationsTrendChart', () => ({ default: () => <div>chart</div> }));

beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: true,
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.mocked(getRecruitmentAnalyticsAction).mockResolvedValue({
    range: { from: '2026-10-31T00:00:00.000Z', to: '2026-11-30T00:00:00.000Z' },
    totals: { applications: 42, openJobs: 5, hired: 2, averageDaysToHire: null },
    funnel: [],
    outcomes: { rejected: 0, cancelled: 0 },
    timeInStage: [],
    trend: [],
    recent: [],
  });
  vi.mocked(getJobPostingsAction).mockResolvedValue(null as never);
  vi.mocked(getAiCostAction).mockResolvedValue({
    range: { from: '2026-10-31T00:00:00.000Z', to: '2026-11-30T00:00:00.000Z' },
    organizationId: 'org-1',
    items: [],
    totals: { calls: 0, promptTokens: 0, completionTokens: 0, estimatedCostUsd: 0 },
    modelsWithoutPrice: [],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const signedInAs = (role: string) => vi.mocked(decodeTokenPayload).mockReturnValue({ role } as never);
const open = async () => render(await HRDashboard({ searchParams: Promise.resolve({}) }));

describe('HRDashboard page', () => {
  it('has a visible title, no breadcrumb and shows the numbers of the period', async () => {
    signedInAs('recruiter');
    await open();
    expect(screen.getByRole('heading', { level: 1, name: 'Bảng điều khiển' })).toBeVisible();
    expect(screen.queryByText('HR Portal')).not.toBeInTheDocument();
    expect(screen.getByText('Đơn ứng tuyển trong kỳ').parentElement).toHaveTextContent('42');
    expect(screen.getByRole('link', { name: /Quản lý tuyển dụng/ })).toHaveAttribute('href', '/jobs');
    expect(screen.getByText('Chưa có tin đang tuyển')).toBeInTheDocument();
    expect(screen.getByText('Chưa có ứng viên mới')).toBeInTheDocument();
  });

  it('keeps the AI cost from a recruiter and does not even ask for it', async () => {
    signedInAs('recruiter');
    await open();
    expect(screen.queryByRole('region', { name: 'Chi phí AI' })).not.toBeInTheDocument();
    expect(getAiCostAction).not.toHaveBeenCalled();
  });

  it('shows the AI cost to an organization admin', async () => {
    signedInAs('org_admin');
    await open();
    expect(screen.getByRole('region', { name: 'Chi phí AI' })).toBeInTheDocument();
  });
});
