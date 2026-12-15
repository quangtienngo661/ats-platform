'use client';

import { useState } from 'react';
import { RoomEvent, Track } from 'livekit-client';
import {
    CarouselLayout,
    FocusLayout,
    FocusLayoutContainer,
    GridLayout,
    isTrackReference,
    LayoutContextProvider,
    ParticipantTile,
    RoomAudioRenderer,
    useTracks,
} from '@livekit/components-react';
import { RoomChat } from './RoomChat';
import { RoomConnectionNotice, RoomControls } from './RoomControls';

/**
 * The call: everyone's camera in a grid, a shared screen in focus, Vietnamese controls and chat.
 * Same layout as LiveKit's `VideoConference`, whose labels are hard-coded in English.
 */
export function RoomConference() {
    const [chatOpen, setChatOpen] = useState(false);
    const tracks = useTracks(
        [
            { source: Track.Source.Camera, withPlaceholder: true },
            { source: Track.Source.ScreenShare, withPlaceholder: false },
        ],
        { updateOnlyOn: [RoomEvent.ActiveSpeakersChanged], onlySubscribed: false },
    );
    const screenShare = tracks.find(
        (track) => isTrackReference(track) && track.publication.source === Track.Source.ScreenShare,
    );

    return (
        <LayoutContextProvider>
            <div className="lk-video-conference">
                <div className="lk-video-conference-inner">
                    {screenShare ? (
                        <div className="lk-focus-layout-wrapper">
                            <FocusLayoutContainer>
                                <CarouselLayout tracks={tracks.filter((track) => track !== screenShare)}>
                                    <ParticipantTile />
                                </CarouselLayout>
                                <FocusLayout trackRef={screenShare} />
                            </FocusLayoutContainer>
                        </div>
                    ) : (
                        <div className="lk-grid-layout-wrapper">
                            <GridLayout tracks={tracks}>
                                <ParticipantTile />
                            </GridLayout>
                        </div>
                    )}
                    <RoomControls chatOpen={chatOpen} onToggleChat={() => setChatOpen((open) => !open)} />
                </div>
                {chatOpen && <RoomChat />}
                <RoomAudioRenderer />
                <RoomConnectionNotice />
            </div>
        </LayoutContextProvider>
    );
}
