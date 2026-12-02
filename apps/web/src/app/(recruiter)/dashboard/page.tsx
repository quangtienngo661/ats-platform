import { cookies } from 'next/headers';
import { ArrowRight } from 'lucide-react';
import { getUiVariant } from '@/lib/ui-variant';
import LegacyHRDashboard from '@/legacy/app/(recruiter)/dashboard/page';
import { ButtonLink, PageToolbar, Reveal } from '@/components/ui';
import { decodeTokenPayload } from '@/lib/decodeTokenPayload';
import { dashboardPeriod } from '@/lib/dashboard-periods';
import { getAiCostAction, getRecruitmentAnalyticsAction } from '@/servers/analytics/analytics.action';
import { getJobPostingsAction } from '@/servers/job-postings/job-postings.action';
import DashboardKpiCards from '@/components/dashboard/DashboardKpiCards';
import ApplicationsTrendChart from '@/components/dashboard/ApplicationsTrendChart';
import RecentCandidates from '@/components/dashboard/RecentCandidates';
import OpenJobsList from '@/components/dashboard/OpenJobsList';
import { RecruitmentFunnel, TimeInStage } from '@/components/dashboard/RecruitmentFunnel';
import { AiCostPanel } from '@/components/dashboard/AiCostPanel';
import { DashboardFilters } from '@/components/dashboard/DashboardFilters';

export const dynamic = 'force-dynamic';

const DAY = 86_400_000;

interface DashboardPageProps {
    searchParams: Promise<{ days?: string; jobId?: string }>;
}

function dayLabel(isoDate: string) {
    const [, month, day] = isoDate.split('-');
    return `${day}/${month}`;
}

// GĐ4 part 3: every number comes from GET /analytics/recruitment, counted by the API in the
// caller's scope (A-04: the old page sliced the first six cards of a whole board).
export default async function HRDashboard({ searchParams }: DashboardPageProps) {
    if ((await getUiVariant()) === 'legacy') return <LegacyHRDashboard />;

    const { days: daysParam, jobId } = await searchParams;
    const days = dashboardPeriod(daysParam);
    const to = new Date();
    const from = new Date(to.getTime() - days * DAY);
    const range = { from: from.toISOString(), to: to.toISOString() };

    const role = decodeTokenPayload((await cookies()).get('accessToken')?.value ?? '')?.role;
    const showCost = role === 'admin' || role === 'org_admin';

    const [analytics, jobs, cost] = await Promise.all([
        getRecruitmentAnalyticsAction({ ...range, jobId }),
        getJobPostingsAction({ status: 'active', limit: 100 }),
        showCost ? getAiCostAction(range) : Promise.resolve(null),
    ]);
    const openJobs = jobs?.items ?? [];

    return (
        <div className="space-y-4 p-4 lg:p-6">
            <PageToolbar title="Bảng điều khiển">
                <ButtonLink href="/jobs" variant="secondary">
                    Quản lý tuyển dụng <ArrowRight size={14} aria-hidden="true" />
                </ButtonLink>
            </PageToolbar>

            <DashboardFilters
                days={days}
                jobId={jobId}
                jobs={openJobs.map(job => ({ jobId: job.jobId, title: job.title }))}
            />

            <DashboardKpiCards totals={analytics.totals} />

            <Reveal delay={0.12}>
                <ApplicationsTrendChart
                    data={analytics.trend.map(point => ({ month: dayLabel(point.date), value: point.count }))}
                    subtitle={`Số đơn mỗi ngày, ${days} ngày gần nhất`}
                />
            </Reveal>

            <Reveal delay={0.15} className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <RecruitmentFunnel funnel={analytics.funnel} outcomes={analytics.outcomes} />
                <TimeInStage timeInStage={analytics.timeInStage} />
            </Reveal>

            {cost && <AiCostPanel cost={cost} />}

            <Reveal delay={0.18} className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <RecentCandidates applications={analytics.recent} />
                </div>
                <OpenJobsList jobs={openJobs} />
            </Reveal>
        </div>
    );
}
