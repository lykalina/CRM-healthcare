import { useState, type ReactNode } from 'react';

interface CollapsibleSectionProps {
    title: string;
    children: ReactNode;
    defaultOpen?: boolean;
    className?: string;
}

export default function CollapsibleSection({
                                               title,
                                               children,
                                               defaultOpen = false,
                                               className = '',
                                           }: CollapsibleSectionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className={className}>
            <button
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                aria-expanded={isOpen}
                className="flex items-center gap-[8px] w-full text-left cursor-pointer"
            >
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className={`shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-0' : 'rotate-180'
                    }`}
                    aria-hidden="true"
                >
                    <rect width="20" height="20" rx="5" fill="#8F6AFE" />
                    <path
                        d="M4.23864 12.7549C3.92045 12.428 3.92045 11.8981 4.23864 11.5713L9.42386 6.24513C9.74206 5.91829 10.2579 5.91829 10.5761 6.24513L15.7614 11.5713C16.0795 11.8981 16.0795 12.428 15.7614 12.7549C15.4432 13.0817 14.9273 13.0817 14.6091 12.7549L10 8.02051L5.39091 12.7549C5.07272 13.0817 4.55683 13.0817 4.23864 12.7549Z"
                        fillRule="evenodd"
                        clipRule="evenodd"
                        fill="white"
                    />
                </svg>
                <span className="text-[16px] font-semibold text-text-primary">
                    {title}
                </span>
            </button>

            {isOpen && (
                <div className="mt-[12px]">
                    {children}
                </div>
            )}
        </div>
    );
}