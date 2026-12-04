import { useCallback, type ChangeEvent } from 'react';
import type { Note } from '../../../shared/components/Calendar/useCalendarViewModel';

interface UseNotesPanelHandlersProps {
    onDraftChange: (value: string) => void;
    onStartEdit: (note: Note) => void;
}

export function useNotesPanelHandlers({
                                          onDraftChange,
                                          onStartEdit,
                                      }: UseNotesPanelHandlersProps) {
    const handleDraftChange = useCallback(
        (event: ChangeEvent<HTMLTextAreaElement>) => {
            onDraftChange(event.target.value);
        },
        [onDraftChange]
    );

    const createStartEditHandler = useCallback(
        (note: Note) => () => onStartEdit(note),
        [onStartEdit]
    );

    return {
        handleDraftChange,
        createStartEditHandler,
    };
}
