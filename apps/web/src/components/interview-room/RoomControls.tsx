'use client';

import { useState } from 'react';
import { ConnectionState, Track } from 'livekit-client';
import {
    DisconnectButton,
    StartAudio,
    StartMediaButton,
    TrackToggle,
    useConnectionState,
} from '@livekit/components-react';

interface RoomControlsProps {
    chatOpen: boolean;
    onToggleChat: () => void;
}

/**
 * The room's control bar with Vietnamese labels. LiveKit's own `ControlBar` hard-codes English
 * ("Share screen", "Leave"…), so it is rebuilt from the same building blocks.
 */
export function RoomControls({ chatOpen, onToggleChat }: RoomControlsProps) {
    const [sharing, setSharing] = useState(false);

    return (
        <div className="lk-control-bar">
            <TrackToggle source={Track.Source.Microphone}>Micro</TrackToggle>
            <TrackToggle source={Track.Source.Camera}>Camera</TrackToggle>
            <TrackToggle
                source={Track.Source.ScreenShare}
                captureOptions={{ audio: true, selfBrowserSurface: 'include' }}
                onChange={(enabled) => setSharing(enabled)}
            >
                {sharing ? 'Dừng chia sẻ màn hình' : 'Chia sẻ màn hình'}
            </TrackToggle>
            <button type="button" className="lk-button" aria-pressed={chatOpen} onClick={onToggleChat}>
                Trò chuyện
            </button>
            <DisconnectButton>Rời phòng</DisconnectButton>
            {/* Shown by LiveKit only when the browser blocks autoplay. */}
            <StartAudio label="Bật âm thanh" />
            <StartMediaButton label="Bật phát video" />
        </div>
    );
}

const CONNECTION_TEXT: Partial<Record<ConnectionState, string>> = {
    [ConnectionState.Connecting]: 'Đang kết nối…',
    [ConnectionState.Reconnecting]: 'Đang kết nối lại…',
    [ConnectionState.SignalReconnecting]: 'Đang kết nối lại…',
};

/** Replaces LiveKit's English "Connecting" toast. Nothing is shown once connected. */
export function RoomConnectionNotice() {
    const text = CONNECTION_TEXT[useConnectionState()];
    if (!text) return null;
    return (
        <div role="status" className="lk-toast lk-toast-connection-state">
            {text}
        </div>
    );
}
