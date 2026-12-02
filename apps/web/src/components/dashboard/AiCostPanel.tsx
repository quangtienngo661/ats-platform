import { Surface, TBody, TD, TH, THead, TR, Table } from '@/components/ui';
import type { IAiCostSummary } from '@/types/interfaces/analytics.interface';

const ACTION_LABEL: Record<string, string> = {
    cv_parsing: 'Phân tích CV',
    cv_scoring: 'Chấm CV',
    mock_interview: 'Phỏng vấn thử',
    job_parsing: 'Phân tích JD',
    embedding: 'Embedding',
    copilot: 'AI co-pilot',
};

export function formatUsd(value: number | null): string {
    if (value === null) return 'Chưa có giá';
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
}

const formatCount = (value: number) => value.toLocaleString('vi-VN');

interface AiCostPanelProps {
    cost: IAiCostSummary;
}

/** AI usage of the period, priced with the admin's model prices (GĐ4 R22). */
export function AiCostPanel({ cost }: AiCostPanelProps) {
    return (
        <Surface as="section" aria-labelledby="ai-cost-title" className="p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                    <h2 id="ai-cost-title" className="text-title-sm text-ink">
                        Chi phí AI
                    </h2>
                    <p className="mt-0.5 text-caption text-ink-3">Ước tính theo giá model do quản trị viên nhập (USD)</p>
                </div>
                <p className="text-body-sm tabular-nums text-ink-2">
                    Tổng: <span className="font-medium text-ink">{formatUsd(cost.totals.estimatedCostUsd)}</span>
                    {' '}· {formatCount(cost.totals.calls)} lượt gọi
                </p>
            </div>

            {cost.modelsWithoutPrice.length > 0 && (
                <p role="status" className="mt-3 rounded-ctl bg-warning-soft px-3 py-2 text-body-sm text-warning">
                    Chưa có giá cho: {cost.modelsWithoutPrice.join(', ')}. Tổng chi phí chưa tính được.
                </p>
            )}

            {cost.items.length === 0 ? (
                <p className="mt-4 text-body-sm text-ink-3">Chưa có lượt gọi AI nào trong kỳ</p>
            ) : (
                <div className="mt-3">
                    <Table className="min-w-[520px]" aria-label="Chi phí AI theo tháng và tác vụ">
                        <THead>
                            <TR>
                                <TH>Tháng</TH>
                                <TH>Tác vụ</TH>
                                <TH numeric>Lượt gọi</TH>
                                <TH numeric>Token vào</TH>
                                <TH numeric>Token ra</TH>
                                <TH numeric>Chi phí</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {cost.items.map(item => (
                                <TR key={`${item.month}-${item.actionType}`}>
                                    <TD className="text-ink">{item.month}</TD>
                                    <TD className="text-ink">{ACTION_LABEL[item.actionType] ?? item.actionType}</TD>
                                    <TD numeric>
                                        {formatCount(item.calls)}
                                        {item.failedCalls > 0 && <span className="text-danger"> ({item.failedCalls} lỗi)</span>}
                                    </TD>
                                    <TD numeric>{formatCount(item.promptTokens)}</TD>
                                    <TD numeric>{formatCount(item.completionTokens)}</TD>
                                    <TD numeric className="text-ink">{formatUsd(item.estimatedCostUsd)}</TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                </div>
            )}
        </Surface>
    );
}
