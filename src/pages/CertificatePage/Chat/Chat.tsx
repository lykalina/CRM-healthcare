import { useState, type FormEvent } from 'react';
import { useChatViewModel } from './useChatViewModel';

interface ChatProps {
    chatId: string;
    initialMessage?: string;
}

export default function Chat({ chatId, initialMessage }: ChatProps) {
    const { messages, sendMessage, isConnected } = useChatViewModel(chatId, initialMessage);
    const [input, setInput] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !isConnected) return;
        sendMessage(input);
        setInput('');
    };

    return (
        <div className="bg-bg-primary rounded-[10px] p-[16px] flex flex-col h-[300px]">
            <div className="flex-1 overflow-y-auto flex flex-col gap-[8px] mb-[12px] scrollbar-thin">
                {messages.map((msg) => (
                    <div key={msg.id} className="flex flex-col">
                        <p className="text-[15px] text-text-primary bg-bg-card rounded-lg p-[8px] inline-block self-start">
                            {msg.text}
                        </p>
                        <p className="text-[11px] text-text-secondary mt-[2px]">
                            {msg.date} | {msg.author}
                        </p>
                    </div>
                ))}
                {!isConnected && (
                    <p className="text-[13px] text-text-secondary">Connecting to chat...</p>
                )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-[8px]">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-bg-card rounded-[8px] px-[12px] py-[8px] text-[14px] outline-none"
                    disabled={!isConnected}
                />
                <button
                    type="submit"
                    disabled={!isConnected || !input.trim()}
                    className="bg-[#8F6AFE] text-white px-[16px] py-[8px] rounded-[8px] text-[14px] font-semibold disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    );
}