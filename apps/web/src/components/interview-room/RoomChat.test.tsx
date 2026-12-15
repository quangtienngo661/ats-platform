import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomChat } from './RoomChat';

const livekit = vi.hoisted(() => ({
  send: vi.fn(),
  chatMessages: [] as Array<{ id: string; timestamp: number; message: string; from?: { identity: string; name?: string } }>,
}));
vi.mock('@livekit/components-react', () => ({
  useChat: () => ({ send: livekit.send, chatMessages: livekit.chatMessages, isSending: false }),
}));

describe('RoomChat', () => {
  beforeEach(() => {
    livekit.send.mockReset().mockResolvedValue(undefined);
    livekit.chatMessages = [];
  });

  it('says there is no message yet, in Vietnamese', () => {
    render(<RoomChat />);

    expect(screen.getByRole('heading', { name: 'Trò chuyện' })).toBeInTheDocument();
    expect(screen.getByText('Chưa có tin nhắn.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Tin nhắn' })).toHaveAttribute('placeholder', 'Nhập tin nhắn');
    expect(screen.getByRole('button', { name: 'Gửi' })).toBeInTheDocument();
  });

  it('lists each message under its sender, falling back to the identity', () => {
    livekit.chatMessages = [
      { id: 'm1', timestamp: 1, message: 'Chào bạn', from: { identity: 'u1', name: 'Phỏng vấn viên' } },
      { id: 'm2', timestamp: 2, message: 'Em chào anh', from: { identity: 'u2' } },
    ];
    render(<RoomChat />);

    const items = within(screen.getByRole('list', { name: 'Tin nhắn trong phòng' })).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['Phỏng vấn viênChào bạn', 'u2Em chào anh']);
  });

  it('sends the trimmed text and clears the box; a blank message is not sent', async () => {
    const user = userEvent.setup();
    render(<RoomChat />);
    const box = screen.getByRole('textbox', { name: 'Tin nhắn' });

    await user.type(box, '   ');
    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(livekit.send).not.toHaveBeenCalled();

    await user.clear(box);
    await user.type(box, '  Em nghe rõ ạ  {Enter}');
    expect(livekit.send).toHaveBeenCalledExactlyOnceWith('Em nghe rõ ạ');
    expect(box).toHaveValue('');
  });
});
