import type { ReactNode } from 'react';

interface TextButtonProps {
    children: ReactNode;
    onClick?: () => void;
    className?: string;
    variant?: 'primary' | 'danger';
}

const variantClasses = {
    primary: 'text-font-accent hover:underline',
    danger: 'text-red-500 hover:underline',
};

export default function TextButton({
                                       children,
                                       onClick,
                                       className = '',
                                       variant = 'primary',
                                   }: TextButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`cursor-pointer text-[13px] ${variantClasses[variant]} ${className}`}
        >
            {children}
        </button>
    );
}