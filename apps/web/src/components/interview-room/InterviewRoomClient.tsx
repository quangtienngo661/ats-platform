'use client';

import '@livekit/components-styles';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LiveKitRoom, PreJoin } from '@livekit/components-react';
import type { LocalUserChoices } from '@livekit/components-react';
import type { IInterviewRoomAccess } from '@/types/interfaces/interview-room.interface';
import { RoomConference } from './RoomConference';
import { formatRoomTime } from './room-time';
import { WaitingCandidateBanner } from './WaitingCandidateBanner';

interface InterviewRoomClientProps {
    interviewId: string;
    access: IInterviewRoomAccess;
    /** Where to go when the call ends: the caller's own schedule list. */
    backHref: string;
}

/**
 * The built-in interview room: a device check first, then the call (camera, microphone,
 * screen share, chat) with Vietnamese labels. The token comes from the API,
 * which already decided this person may be here now.
 */
export function InterviewRoomClient({ interviewId, access, backHref }: InterviewRoomClientProps) {
    const router = useRouter();
    const [choices, setChoices] = useState<LocalUserChoices | null>(null);

    return (
        <div className="flex h-dvh flex-col bg-[var(--lk-bg)]" data-lk-theme="default">
            <header className="flex items-center justify-between px-4 py-3 text-white">
                <h1 className="text-body font-semibold">Phòng phỏng vấn</h1>
                <p className="text-caption text-white/70">Phòng đóng lúc {formatRoomTime(access.expiresAt)}</p>
            </header>
            {access.role === 'interviewer' && (
                <WaitingCandidateBanner interviewId={interviewId} initial={access.waitingCandidate} />
            )}

            <div className="min-h-0 flex-1">
                {choices ? (
                    <LiveKitRoom
                        serverUrl={access.serverUrl}
                        token={access.token}
                        connect
                        video={choices.videoEnabled ? { deviceId: choices.videoDeviceId } : false}
                        audio={choices.audioEnabled ? { deviceId: choices.audioDeviceId } : false}
                        onDisconnected={() => router.push(backHref)}
                        style={{ height: '100%' }}
                    >
                        <RoomConference />
                    </LiveKitRoom>
                ) : (
                    <div className="flex h-full items-center justify-center px-4">
                        <PreJoin
                            defaults={{ username: access.displayName }}
                            joinLabel="Vào phòng"
                            micLabel="Micro"
                            camLabel="Camera"
                            userLabel="Tên hiển thị"
                            persistUserChoices={false}
                            onSubmit={setChoices}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
