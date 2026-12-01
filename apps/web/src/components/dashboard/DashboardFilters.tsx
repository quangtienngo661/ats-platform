'use client';

import { useRouter } from 'next/navigation';
import { Select } from '@/components/ui';
import { DASHBOARD_PERIODS } from '@/lib/dashboard-periods';

interface DashboardFiltersProps {
    days: number;
    jobId?: string;
    jobs: { jobId: string; title: string }[];
}

/** The dashboard's period and job live in the address, so a view can be shared and reloaded. */
export function DashboardFilters({ days, jobId, jobs }: DashboardFiltersProps) {
    const router = useRouter();
    const go = (nextDays: number, nextJobId?: string) => {
        const params = new URLSearchParams({ days: String(nextDays) });
        if (nextJobId) params.set('jobId', nextJobId);
        router.push(`/dashboard?${params.toString()}`);
    };

    return (
        <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Select
                aria-label="Khoảng thời gian"
                className="w-44"
                value={String(days)}
                onChange={event => go(Number(event.target.value), jobId)}
            >
                {DASHBOARD_PERIODS.map(period => (
                    <option key={period} value={period}>{period} ngày gần nhất</option>
                ))}
            </Select>
            <Select
                aria-label="Tin tuyển dụng"
                className="w-60 max-w-full"
                value={jobId ?? ''}
                onChange={event => go(days, event.target.value || undefined)}
            >
                <option value="">Tất cả tin tuyển dụng</option>
                {jobs.map(job => (
                    <option key={job.jobId} value={job.jobId}>{job.title}</option>
                ))}
            </Select>
        </div>
    );
}
