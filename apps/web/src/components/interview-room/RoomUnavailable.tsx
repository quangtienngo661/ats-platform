import { VideoOff } from 'lucide-react';
import { ButtonLink, Surface } from '@/components/ui';

interface RoomUnavailableProps {
    message: string;
    backHref: string;
}

export function RoomUnavailable({ message, backHref }: RoomUnavailableProps) {
    return (
        <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
            <Surface className="flex w-full max-w-md flex-col items-center gap-3 p-6 text-center">
                <VideoOff aria-hidden="true" strokeWidth={1.75} className="size-8 text-danger" />
                <h1 className="text-title-sm text-ink">Không vào được phòng phỏng vấn</h1>
                <p className="break-words text-body-sm text-ink-3">{message}</p>
                <ButtonLink href={backHref} className="mt-2">
                    Quay lại lịch phỏng vấn
                </ButtonLink>
            </Surface>
        </div>
    );
}
