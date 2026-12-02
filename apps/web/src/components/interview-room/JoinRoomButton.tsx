import { Video } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui';
import { interviewRoomPath } from '@/lib/meeting-link';
import { roomTiming, roomWindow } from '@/lib/interview-room-window';

interface JoinRoomButtonProps {
    interviewId: string;
    startAt: string;
    durationMinutes: number;
    status: string;
    /** The viewer's clock, read after mount by the parent. */
    now: Date;
}

const LABEL = 'Vào phòng phỏng vấn';

function formatTime(date: Date) {
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

/** Entry to the built-in room: a link while it is open, a disabled button before. */
export function JoinRoomButton({ interviewId, startAt, durationMinutes, status, now }: JoinRoomButtonProps) {
    const timing = roomTiming({ startAt, durationMinutes, status }, now);
    if (timing === 'closed') return null;

    if (timing === 'not_yet') {
        const { opensAt } = roomWindow(startAt, durationMinutes);
        return (
            <span className="inline-flex flex-wrap items-center gap-2">
                <Button variant="secondary" size="sm" disabled>
                    <Video aria-hidden="true" strokeWidth={1.75} />
                    {LABEL}
                </Button>
                <span className="text-caption text-ink-3">Phòng mở lúc {formatTime(opensAt)}</span>
            </span>
        );
    }

    return (
        <ButtonLink href={interviewRoomPath(interviewId)} variant="accent" size="sm">
            <Video aria-hidden="true" strokeWidth={1.75} />
            {LABEL}
        </ButtonLink>
    );
}
