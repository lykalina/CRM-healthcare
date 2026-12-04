import { useState, useEffect, useRef, useCallback } from 'react';

export interface ChatMessage {
    id: string;
    text: string;
    author: string;
    date: string;
}

const WS_URL = import.meta.env.VITE_WS_URL as string;

function getStorageKey(chatId: string) {
    return `crm-chat-${chatId}`;
}

function readHistory(chatId: string): ChatMessage[] {
    try {
        const raw = localStorage.getItem(getStorageKey(chatId));
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeHistory(chatId: string, messages: ChatMessage[]) {
    localStorage.setItem(getStorageKey(chatId), JSON.stringify(messages));
}

export function useChatViewModel(chatId: string, initialMessage?: string) {
    const [messages, setMessages] = useState<ChatMessage[]>(() => readHistory(chatId));
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const isInitialEcho = useRef(true);
    const didInit = useRef(false);

    useEffect(() => {
        if (didInit.current) return;
        didInit.current = true;

        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;
        isInitialEcho.current = !!initialMessage;

        ws.onopen = () => {
            setIsConnected(true);
            if (initialMessage) {
                ws.send(initialMessage);
            }
        };

        ws.onclose = () => setIsConnected(false);
        ws.onerror = () => setIsConnected(false);

        ws.onmessage = (event) => {
            const text = String(event.data);

            if (text.startsWith('Request served by')) return;

            const isInitial = isInitialEcho.current && text === initialMessage;
            if (isInitial) isInitialEcho.current = false;

            const newMessage: ChatMessage = {
                id: `ws-${Date.now()}-${Math.random()}`,
                text,
                author: isInitial ? 'Amanda Cooper' : 'You',
                date: new Date().toLocaleString(),
            };

            setMessages((prev) => {
                const updated = [...prev, newMessage];
                writeHistory(chatId, updated);
                return updated;
            });
        };

        return () => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.close();
            }
        };
    }, [chatId, initialMessage]);

    const sendMessage = useCallback((text: string) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(text);
        }
    }, []);

    return {
        messages,
        sendMessage,
        isConnected,
    };
}