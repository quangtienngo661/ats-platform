'use client';

import { Hourglass } from 'lucide-react';
import { Button, ButtonLink, Surface } from '@/components/ui';
import type { IInterviewRoomWaiting } from '@/types/interfaces/interview-room.interface';
import { formatRoomTime } from './room-time';

interface WaitingRoomProps {
    waiting: IInterviewRoomWaiting;
    backHref: string;
    checking: boolean;
    onCheckAgain: () => void;
}

/** The candidate's side of the waiting room (R27): no token, nothing to connect to yet. */
export function WaitingRoom({ waiting, backHref, checking, onCheckAgain }: WaitingRoomProps) {
    return (
        <div className="flex h-dvh flex-col bg-canvas">
            <header className="flex items-center justify-between gap-3 px-4 py-3">
                <p className="text-body font-semibold text-ink">Phòng phỏng vấn</p>
                <p className="text-caption text-ink-3">Phòng đóng lúc {formatRoomTime(waiting.closesAt)}</p>
            </header>

            <div className="flex flex-1 items-center justify-center px-4">
                <Surface className="flex w-full max-w-md flex-col items-center gap-3 p-6 text-center">
                    <Hourglass aria-hidden="true" strokeWidth={1.75} className="size-8 text-accent" />
                    <h1 className="text-title-sm text-ink">Đang chờ người phỏng vấn cho vào</h1>
                    <p className="text-body-sm text-ink-3">
                        Trang tự chuyển sang bước kiểm tra thiết bị khi bạn được cho vào.
                    </p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2">
                        <Button onClick={onCheckAgain} disabled={checking}>
                            {checking ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
                        </Button>
                        <ButtonLink href={backHref} variant="secondary">
                            Quay lại lịch phỏng vấn
                        </ButtonLink>
                    </div>
                </Surface>
            </div>
        </div>
    );
}
