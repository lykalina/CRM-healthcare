import SmallArrowIcon from '../../icons/SmallArrowIcon/SmallArrowIcon';
import { useDropdownButtonViewModel } from './useDropdownButtonViewModel';
import DropdownMenu from "./DropdownMenu/DropdownMenu.tsx";

type ButtonVariant = 'primary' | 'secondary';

export interface DropdownItem {
    id: string;
    label: string;
    onClick?: () => void;
}

interface DropdownButtonProps {
    title: string;
    items: DropdownItem[];
    variant?: ButtonVariant;
    className?: string;
    disabled?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: 'text-font-accent',
    secondary: 'bg-bg-secondary text-bg-card',
};

export default function DropdownButton({
                                           title,
                                           items,
                                           variant = 'primary',
                                           className = '',
                                           disabled = false,
                                       }: DropdownButtonProps) {
    const { isOpen, containerRef, toggle, handleItemClick } =
        useDropdownButtonViewModel();

    return (
        <div ref={containerRef} className={`relative inline-block ${className}`}>
            <button
                type="button"
                onClick={toggle}
                disabled={disabled}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className={`flex items-center justify-center gap-[8px] px-[10px] py-[6px] rounded-[10px] font-semibold text-[16px] lg:text-[20px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${variantClasses[variant]}`}
            >
                <span>{title}</span>
                <SmallArrowIcon
                    className={`shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                />
            </button>

            {isOpen && (
                <DropdownMenu
                    items={items}
                    emptyText={`Here should be ${title.toLowerCase()}`}
                    onItemClick={handleItemClick}
                />
            )}
        </div>
    );
}