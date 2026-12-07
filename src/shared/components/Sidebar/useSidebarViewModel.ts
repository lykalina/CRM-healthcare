import { useState, useEffect, useRef } from 'react';
import { useGetCurrentUserQuery } from '../../../services/userApi';

type PopoverType = 'profile' | 'settings' | 'help' | null;

export function useSidebarViewModel() {
    const { data: user, isLoading, isError } = useGetCurrentUserQuery();
    const [activePopover, setActivePopover] = useState<PopoverType>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!activePopover) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setActivePopover(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [activePopover]);

    useEffect(() => {
        if (!activePopover) return;

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setActivePopover(null);
        };

        document.addEventListener('keydown', handleEsc);
        return () => document.removeEventListener('keydown', handleEsc);
    }, [activePopover]);

    const handleToggle = (type: Exclude<PopoverType, null>) => () => {
        setActivePopover((prev) => (prev === type ? null : type));
    };

    return {
        user,
        isLoading,
        isError,
        activePopover,
        handleToggle,
        containerRef,
    };
}