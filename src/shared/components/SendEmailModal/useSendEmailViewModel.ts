import { useState, useEffect } from 'react';

export function useSendEmailViewModel(
    initialTo: string,
    initialFrom: string,
    isOpen: boolean
) {
    const [to, setTo] = useState(initialTo);
    const [from, setFrom] = useState(initialFrom);
    const [message, setMessage] = useState('');
    const [showError, setShowError] = useState(false);
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        setTo(initialTo);
        setFrom(initialFrom);
    }, [initialTo, initialFrom]);

    useEffect(() => {
        if (!isOpen) {
            setMessage('');
            setShowError(false);
        }
    }, [isOpen]);

    const isValid =
        to.trim() !== '' &&
        from.trim() !== '' &&
        message.trim() !== '';

    const handleSend = async (onSent?: () => void) => {
        if (!isValid) {
            setShowError(true);
            return;
        }

        setIsSending(true);

        try {
            await new Promise((r) => setTimeout(r, 500));
            onSent?.();
        } finally {
            setIsSending(false);
        }
    };

    return {
        to,
        from,
        message,
        setTo,
        setFrom,
        setMessage,
        showError,
        isValid,
        isSending,
        handleSend,
    };
}