import { Surface, TBody, TD, TH, THead, TR, Table } from '@/components/ui';
import type { IRecruitmentAnalytics } from '@/types/interfaces/analytics.interface';

const STAGE_LABEL: Record<string, string> = {
    applied: 'Ứng tuyển',
    screening: 'Sàng lọc',
    interview: 'Phỏng vấn',
    offer: 'Offer',
    hired: 'Đã tuyển',
};
// Later stages get a stronger accent; literal classes so Tailwind keeps them.
const STAGE_TONE: Record<string, string> = {
    applied: 'bg-accent/30',
    screening: 'bg-accent/45',
    interview: 'bg-accent/60',
    offer: 'bg-accent/80',
    hired: 'bg-accent',
};

export function formatPercent(rate: number | null): string {
    return rate === null ? '—' : `${(Math.round(rate * 1000) / 10).toLocaleString('vi-VN')}%`;
}

interface RecruitmentFunnelProps {
    funnel: IRecruitmentAnalytics['funnel'];
    outcomes: IRecruitmentAnalytics['outcomes'];
}

/** How many applications of the period reached each stage, and the rate from the stage before (R18). */
export function RecruitmentFunnel({ funnel, outcomes }: RecruitmentFunnelProps) {
    const top = Math.max(funnel[0]?.reached ?? 0, 1);
    return (
        <Surface as="section" aria-labelledby="funnel-title" className="p-5">
            <h2 id="funnel-title" className="text-title-sm text-ink">
                Phễu tuyển dụng
            </h2>
            <p className="mt-0.5 text-caption text-ink-3">Số đơn trong kỳ đã đạt từng giai đoạn</p>
            <ol className="mt-4 space-y-3">
                {funnel.map(step => (
                    <li key={step.stage} aria-label={`${STAGE_LABEL[step.stage]}: ${step.reached} đơn`}>
                        <div className="flex items-baseline justify-between gap-2 text-body-sm">
                            <span className="text-ink-2">{STAGE_LABEL[step.stage]}</span>
                            <span className="tabular-nums text-ink-3">
                                <span className="font-medium text-ink">{step.reached}</span>
                                {step.stage !== 'applied' && <> · {formatPercent(step.conversion)} so với bước trước</>}
                            </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                            <div
                                className={`h-full rounded-full ${STAGE_TONE[step.stage]}`}
                                style={{ width: `${(step.reached / top) * 100}%` }}
                            />
                        </div>
                    </li>
                ))}
            </ol>
            <p className="mt-4 text-caption text-ink-3">
                Từ chối: <span className="text-ink">{outcomes.rejected}</span> · Ứng viên rút đơn:{' '}
                <span className="text-ink">{outcomes.cancelled}</span>
            </p>
        </Surface>
    );
}

interface TimeInStageProps {
    timeInStage: IRecruitmentAnalytics['timeInStage'];
}

/** Mean days per stage over the stays that ended (R18). */
export function TimeInStage({ timeInStage }: TimeInStageProps) {
    return (
        <Surface as="section" aria-labelledby="stage-time-title" className="p-5">
            <h2 id="stage-time-title" className="text-title-sm text-ink">
                Thời gian ở mỗi giai đoạn
            </h2>
            <p className="mb-3 mt-0.5 text-caption text-ink-3">Số ngày trung bình, chỉ tính các lượt đã chuyển sang giai đoạn sau</p>
            <Table aria-labelledby="stage-time-title">
                <THead>
                    <TR>
                        <TH>Giai đoạn</TH>
                        <TH numeric>Số ngày TB</TH>
                        <TH numeric>Số lượt</TH>
                    </TR>
                </THead>
                <TBody>
                    {timeInStage.map(row => (
                        <TR key={row.stage}>
                            <th scope="row" className="px-3 py-2.5 text-left font-normal text-ink">{STAGE_LABEL[row.stage]}</th>
                            <TD numeric className="text-ink">
                                {row.averageDays === null ? '—' : row.averageDays.toLocaleString('vi-VN')}
                            </TD>
                            <TD numeric>{row.samples}</TD>
                        </TR>
                    ))}
                </TBody>
            </Table>
        </Surface>
    );
}
