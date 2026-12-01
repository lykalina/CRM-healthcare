import type { DropdownItem } from '../DropdownButton';

export function useDropdownMenuViewModel(
    items: DropdownItem[],
    onItemClick: (item: DropdownItem) => void
) {
    const handleItemClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        const itemId = e.currentTarget.dataset.itemId;
        const item = items.find((i) => i.id === itemId);
        if (item) onItemClick(item);
    };

    return {
        handleItemClick,
    };
}