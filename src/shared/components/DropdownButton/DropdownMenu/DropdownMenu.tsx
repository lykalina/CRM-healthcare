import type { DropdownItem } from '../DropdownButton';
import { useDropdownMenuViewModel } from './useDropdownMenuViewModel';

interface DropdownMenuProps {
    items: DropdownItem[];
    emptyText: string;
    onItemClick: (item: DropdownItem) => void;
}

export default function DropdownMenu({ items, emptyText, onItemClick }: DropdownMenuProps) {
    const { handleItemClick } = useDropdownMenuViewModel(items, onItemClick);

    return (
        <div
            role="menu"
            className="absolute top-full left-0 mt-[6px] min-w-full bg-bg-card rounded-[10px] shadow-lg p-[6px] z-50"
        >
            {items.length > 0 ? (
                <ul>
                    {items.map((item) => (
                        <li key={item.id} role="none">
                            <button
                                type="button"
                                role="menuitem"
                                data-item-id={item.id}
                                onClick={handleItemClick}
                                className="w-full text-left px-[12px] py-[8px] rounded-[6px] text-[15px] text-text-primary hover:bg-bg-primary cursor-pointer whitespace-nowrap"
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="px-[12px] py-[8px] text-[14px] text-font-primary whitespace-nowrap">
                    {emptyText}
                </p>
            )}
        </div>
    );
}