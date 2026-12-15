'use client';

import { useState } from 'react';
import { Button, Dialog, Field, Textarea } from '@/components/ui';

interface RejectApplicationDialogProps {
    candidateName: string;
    onCancel: () => void;
    /** `note` is trimmed; empty means no note. It is stored as a staff-only note, never shown to the candidate. */
    onConfirm: (note: string | undefined) => void;
}

/**
 * Rejecting emails the candidate at once and cancels their upcoming interviews, so a drop or a menu choice
 * asks first. The note goes to the history's staff `notes`: `rejectionReason` is shown on the candidate's timeline.
 */
export function RejectApplicationDialog({ candidateName, onCancel, onConfirm }: RejectApplicationDialogProps) {
    const [note, setNote] = useState('');

    return (
        <Dialog
            open
            size="sm"
            onOpenChange={(open) => {
                if (!open) onCancel();
            }}
            title={`Từ chối ${candidateName}?`}
            footer={
                <>
                    <Button variant="secondary" onClick={onCancel}>
                        Hủy
                    </Button>
                    <Button variant="danger" onClick={() => onConfirm(note.trim() || undefined)}>
                        Từ chối
                    </Button>
                </>
            }
        >
            <p className="text-body-sm text-ink-2">
                Ứng viên sẽ nhận email báo kết quả, không kèm lý do. Lịch phỏng vấn sắp tới của đơn này bị huỷ.
            </p>
            <Field label="Ghi chú nội bộ" hint="Không bắt buộc. Ứng viên không thấy." className="mt-4">
                {(field) => (
                    <Textarea {...field} rows={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
                )}
            </Field>
        </Dialog>
    );
}
