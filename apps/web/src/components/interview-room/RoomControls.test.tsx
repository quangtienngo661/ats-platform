// What the room's own controls say and do. LiveKit's components need a browser and a server,
// so they are stand-ins that render their children and report the props this page hands them.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomConnectionNotice, RoomControls } from './RoomControls';

const livekit = vi.hoisted(() => ({
  connectionState: 'connected',
  toggles: {} as Record<string, { onChange?: (enabled: boolean, user: boolean) => void }>,
}));
vi.mock('@livekit/components-react', () => ({
  TrackToggle: (props: { source: string; children: React.ReactNode; onChange?: (enabled: boolean, user: boolean) => void }) => {
    livekit.toggles[props.source] = props;
    return <button type="button">{props.children}</button>;
  },
  DisconnectButton: (props: { children: React.ReactNode }) => <button type="button">{props.children}</button>,
  StartAudio: (props: { label: string }) => <button type="button">{props.label}</button>,
  StartMediaButton: (props: { label: string }) => <button type="button">{props.label}</button>,
  useConnectionState: () => livekit.connectionState,
}));

const ENGLISH = /Microphone|Share screen|Stop screen share|Chat|Leave|Start Video|Start Audio|Connecting|Reconnecting|Send/;

describe('RoomControls', () => {
  beforeEach(() => {
    livekit.toggles = {};
  });

  it('labels every control in Vietnamese', () => {
    render(<RoomControls chatOpen={false} onToggleChat={vi.fn()} />);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Micro',
      'Camera',
      'Chia sẻ màn hình',
      'Trò chuyện',
      'Rời phòng',
      'Bật âm thanh',
      'Bật phát video',
    ]);
    expect(document.body.textContent).not.toMatch(ENGLISH);
  });

  it('says "Dừng chia sẻ màn hình" while sharing, and back again after', () => {
    render(<RoomControls chatOpen={false} onToggleChat={vi.fn()} />);

    act(() => livekit.toggles.screen_share.onChange?.(true, true));
    expect(screen.getByRole('button', { name: 'Dừng chia sẻ màn hình' })).toBeInTheDocument();

    act(() => livekit.toggles.screen_share.onChange?.(false, true));
    expect(screen.getByRole('button', { name: 'Chia sẻ màn hình' })).toBeInTheDocument();
  });

  it('opens and closes the chat and says which state it is in', async () => {
    const user = userEvent.setup();
    const onToggleChat = vi.fn();
    const { rerender } = render(<RoomControls chatOpen={false} onToggleChat={onToggleChat} />);

    expect(screen.getByRole('button', { name: 'Trò chuyện' })).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByRole('button', { name: 'Trò chuyện' }));
    expect(onToggleChat).toHaveBeenCalledTimes(1);

    rerender(<RoomControls chatOpen onToggleChat={onToggleChat} />);
    expect(screen.getByRole('button', { name: 'Trò chuyện' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('RoomConnectionNotice', () => {
  it.each([
    ['connecting', 'Đang kết nối…'],
    ['reconnecting', 'Đang kết nối lại…'],
    ['signalReconnecting', 'Đang kết nối lại…'],
  ])('%s → "%s"', (state, text) => {
    livekit.connectionState = state;
    render(<RoomConnectionNotice />);
    expect(screen.getByRole('status')).toHaveTextContent(text);
  });

  it.each(['connected', 'disconnected'])('says nothing when %s', (state) => {
    livekit.connectionState = state;
    render(<RoomConnectionNotice />);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
