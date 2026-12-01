import { Briefcase, CalendarCheck, UserCheck, Users } from 'lucide-react';
import { Stagger, Stat, Surface } from '@/components/ui';
import type { IRecruitmentAnalytics } from '@/types/interfaces/analytics.interface';

interface DashboardKpiCardsProps {
    /** From GET /analytics/recruitment (GĐ4 R18): the period's numbers, not a slice of the board. */
    totals: IRecruitmentAnalytics['totals'];
}

export default function DashboardKpiCards({ totals }: DashboardKpiCardsProps) {
    const kpis = [
        { label: 'Đơn ứng tuyển trong kỳ', value: totals.applications, Icon: Users },
        { label: 'Tin đang tuyển', value: totals.openJobs, Icon: Briefcase },
        { label: 'Đã tuyển trong kỳ', value: totals.hired, Icon: UserCheck },
        { label: 'Số ngày tuyển trung bình', value: totals.averageDaysToHire, Icon: CalendarCheck },
    ];

    return (
        <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map(({ label, value, Icon }) => (
                <Surface key={label} className="flex items-start justify-between gap-3 p-5">
                    {value !== null && Number.isInteger(value) ? (
                        <Stat label={label} value={value} />
                    ) : (
                        // `Stat` rounds to a whole number and has no empty state, so a mean is written here.
                        <div className="min-w-0">
                            <p className="text-caption text-ink-3">{label}</p>
                            <p className="mt-1 text-display-sm tabular-nums text-ink">
                                {value === null ? '—' : value.toLocaleString('vi-VN')}
                            </p>
                        </div>
                    )}
                    <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-ink-3" />
                </Surface>
            ))}
        </Stagger>
    );
}
