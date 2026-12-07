import { useState } from 'react';

export function useCollapsibleSectionViewModel(defaultOpen = false) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const toggle = () => {
        setIsOpen((v) => !v);
    };

    return {
        isOpen,
        toggle,
    };
}