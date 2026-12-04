import { useState, useEffect } from 'react';

const STORAGE_KEY = 'crm-calendar-notes';

export interface Note {
    id: string;
    text: string;
    createdAt: string;
}

export interface NotesMap {
    [dateKey: string]: Note[];
}

export function toDateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getMonthMatrix(year: number, month: number): (Date | null)[][] {
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: (Date | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function readNotes(): NotesMap {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed: unknown = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? (parsed as NotesMap) : {};
    } catch {
        return {};
    }
}

function writeNotes(notes: NotesMap) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
        return;
    }
}

export function useCalendarMonth() {
    const today = new Date();
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear((y) => y - 1);
        } else {
            setCurrentMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear((y) => y + 1);
        } else {
            setCurrentMonth((m) => m + 1);
        }
    };

    return { currentYear, currentMonth, handlePrevMonth, handleNextMonth };
}

export function useCalendarSelection() {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const selectedKey = toDateKey(selectedDate);

    const handleSelectDate = (date: Date) => {
        setSelectedDate(date);
    };

    return { selectedDate, selectedKey, handleSelectDate };
}

export function useCalendarNotes() {
    const [notes, setNotes] = useState<NotesMap>(() => readNotes());

    useEffect(() => {
        writeNotes(notes);
    }, [notes]);

    const addNote = (dateKey: string, text: string) => {
        const newNote: Note = {
            id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            text,
            createdAt: new Date().toISOString(),
        };
        setNotes((prev) => ({
            ...prev,
            [dateKey]: [...(prev[dateKey] ?? []), newNote],
        }));
    };

    const updateNote = (dateKey: string, noteId: string, text: string) => {
        setNotes((prev) => ({
            ...prev,
            [dateKey]: (prev[dateKey] ?? []).map((n) =>
                n.id === noteId ? { ...n, text } : n
            ),
        }));
    };

    const deleteNote = (dateKey: string, noteId: string) => {
        setNotes((prev) => ({
            ...prev,
            [dateKey]: (prev[dateKey] ?? []).filter((n) => n.id !== noteId),
        }));
    };

    const getNotesForDate = (dateKey: string): Note[] => notes[dateKey] ?? [];

    const createDeleteHandler = (dateKey: string, noteId: string) => () => deleteNote(dateKey, noteId);

    const datesWithNotes = new Set(
        Object.keys(notes).filter((key) => (notes[key]?.length ?? 0) > 0)
    );

    return {
        notes,
        addNote,
        updateNote,
        deleteNote,
        getNotesForDate,
        createDeleteHandler,
        datesWithNotes
    };
}

export function useCalendarNoteForm() {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draftText, setDraftText] = useState('');
    const [showError, setShowError] = useState(false);

    const handleDraftChange = (value: string) => {
        setDraftText(value);
        if (showError) setShowError(false);
    };

    const handleStartEdit = (noteId: string, text: string) => {
        setEditingId(noteId);
        setDraftText(text);
        setShowError(false);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setDraftText('');
        setShowError(false);
    };

    const validate = (): boolean => {
        if (!draftText.trim()) {
            setShowError(true);
            return false;
        }
        return true;
    };

    const resetAfterSave = () => {
        setEditingId(null);
        setDraftText('');
        setShowError(false);
    };

    return {
        editingId,
        draftText,
        showError,
        handleDraftChange,
        handleStartEdit,
        handleCancelEdit,
        validate,
        resetAfterSave,
    };
}