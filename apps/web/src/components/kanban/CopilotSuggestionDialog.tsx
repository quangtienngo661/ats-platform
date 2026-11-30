'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button, ButtonLink, Dialog } from '@/components/ui';
import {
    applyCopilotSuggestionAction,
    dismissCopilotSuggestionAction,
    explainCopilotSuggestionAction,
} from '@/servers/applications/copilot.action';
import type { IApplicationDto } from '@/types/interfaces/application.interface';
import type { ICopilotSuggestion } from '@/types/interfaces/copilot.interface';

interface CopilotSuggestionDialogProps {
    applicationId: string;
    candidateName: string;
    jobId: string;
    suggestion: ICopilotSuggestion;
    onClose: () => void;
    /** After apply: the refreshed application (null when the API did not return one). */
    onApplied: (application: IApplicationDto | null) => void;
    onDismissed: () => void;
}

const APPLY_LABEL: Record<string, string> = {
    move_status: 'Áp dụng',
    run_screening: 'Chạy sàng lọc',
};

/**
 * One co-pilot suggestion: why, and what the recruiter can do with it. Nothing happens
 * until the recruiter presses a button (ADR 0002); a rejection is never one of them.
 */
export function CopilotSuggestionDialog({
    applicationId, candidateName, jobId, suggestion, onClose, onApplied, onDismissed,
}: CopilotSuggestionDialogProps) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<string | null>(null);

    const run = async (work: () => Promise<void>) => {
        setBusy(true);
        setError(null);
        try {
            await work();
        } finally {
            setBusy(false);
        }
    };

    const apply = () => run(async () => {
        const result = await applyCopilotSuggestionAction(applicationId, suggestion.key);
        if (result.ok) onApplied(result.data.application);
        else setError(result.message);
    });

    const dismiss = () => run(async () => {
        const result = await dismissCopilotSuggestionAction(applicationId, suggestion.key);
        if (result.ok) onDismissed();
        else setError(result.message);
    });

    const explain = () => run(async () => {
        const result = await explainCopilotSuggestionAction(applicationId);
        if (result.ok) setExplanation(result.data.explanation);
        else setError(result.message);
    });

    const profileHref = `/jobs/${jobId}/candidates/${applicationId}`;
    const action = suggestion.action.type;

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !busy) onClose();
            }}
            title="Gợi ý của AI co-pilot"
            footer={
                <>
                    <Button variant="ghost" onClick={explain} disabled={busy || explanation !== null}>
                        AI giải thích
                    </Button>
                    <Button variant="secondary" onClick={dismiss} disabled={busy}>
                        Bỏ qua
                    </Button>
                    {action === 'move_status' || action === 'run_screening' ? (
                        <Button onClick={apply} disabled={busy}>
                            {APPLY_LABEL[action]}
                        </Button>
                    ) : action === 'schedule_interview' ? (
                        <ButtonLink href="/interviews">Đặt lịch</ButtonLink>
                    ) : (
                        <ButtonLink href={profileHref}>Mở hồ sơ</ButtonLink>
                    )}
                </>
            }
        >
            <p className="flex items-center gap-1.5 text-caption text-accent-text">
                <Sparkles aria-hidden="true" strokeWidth={1.75} className="size-3.5 shrink-0" />
                <span className="min-w-0 break-words">Gợi ý cho {candidateName}</span>
            </p>
            <h3 className="mt-1 text-title-sm text-ink">{suggestion.title}</h3>

            <ul className="mt-3 list-disc space-y-1 pl-5 text-body-sm text-ink" aria-label="Lý do">
                {suggestion.reasons.map(reason => <li key={reason}>{reason}</li>)}
            </ul>

            {explanation && (
                <p className="mt-3 rounded-ctl bg-surface-2 px-3 py-2 text-body-sm text-ink" aria-label="Giải thích của AI">
                    {explanation}
                </p>
            )}
            {error && (
                <p role="alert" className="mt-3 rounded-ctl bg-danger-soft px-3 py-2 text-body-sm text-danger">
                    {error}
                </p>
            )}

            <p className="mt-3 text-caption text-ink-3">Bạn quyết định; gợi ý không tự thực hiện.</p>
        </Dialog>
    );
}
