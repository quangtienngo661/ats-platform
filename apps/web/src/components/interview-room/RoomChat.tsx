'use client';

import { useState, type FormEvent } from 'react';
import { useChat } from '@livekit/components-react';

/** In-call chat with Vietnamese labels; LiveKit's `Chat` prefab hard-codes "Send" and "Enter a message…". */
export function RoomChat() {
    const { send, chatMessages, isSending } = useChat();
    const [text, setText] = useState('');

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const message = text.trim();
        if (!message) return;
        await send(message);
        setText('');
    };

    return (
        <aside className="lk-chat">
            <div className="lk-chat-header">
                <h2>Trò chuyện</h2>
            </div>
            {chatMessages.length === 0 ? (
                <p className="lk-list lk-chat-messages">Chưa có tin nhắn.</p>
            ) : (
                <ul className="lk-list lk-chat-messages" aria-label="Tin nhắn trong phòng">
                    {chatMessages.map((entry) => (
                        <li key={entry.id ?? entry.timestamp} className="lk-chat-entry">
                            <strong className="lk-participant-name">{entry.from?.name || entry.from?.identity}</strong>
                            <span className="lk-message-body">{entry.message}</span>
                        </li>
                    ))}
                </ul>
            )}
            <form className="lk-chat-form" onSubmit={submit}>
                <input
                    className="lk-form-control lk-chat-form-input"
                    aria-label="Tin nhắn"
                    placeholder="Nhập tin nhắn"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                />
                <button type="submit" className="lk-button lk-chat-form-button" disabled={isSending}>
                    Gửi
                </button>
            </form>
        </aside>
    );
}
