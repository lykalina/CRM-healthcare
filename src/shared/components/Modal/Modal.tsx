import type { ReactNode, MouseEvent } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    type?: string;
}

export default function Modal({ isOpen, onClose, title, children, type = 'default' }: ModalProps) {
    if (!isOpen) return null;

    const handleContentClick = (e: MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-[16px]" onClick={onClose}>
            <div
                className={`w-full overflow-y-auto p-[20px] lg:p-[24px] ${
                    type === 'default' ? 'bg-bg-card rounded-[10px] max-w-[500px]' : ''
                }`}
                onClick={handleContentClick}
            >
                <div className="flex justify-between items-center mb-[16px]">
                    <h2 className="text-[20px] font-bold text-text-primary">{title}</h2>
                    <button type="button" onClick={onClose} className="cursor-pointer text-text-secondary">✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}