import PageHeader from '../../shared/components/PageHeader/PageHeader';
import Calendar from '../../shared/components/Calendar/Calendar';
import {
    useCalendarMonth,
    useCalendarSelection,
    useCalendarNotes,
    useCalendarNoteForm,
    type Note,
} from '../../shared/components/Calendar/useCalendarViewModel';
import NotesPanel from "./NotesPanel/NotesPanel.tsx";

export default function CalendarPage() {
    const { currentYear, currentMonth, handlePrevMonth, handleNextMonth } = useCalendarMonth();
    const { selectedDate, selectedKey, handleSelectDate } = useCalendarSelection();
    const { addNote, updateNote, getNotesForDate, createDeleteHandler, datesWithNotes } = useCalendarNotes();
    const form = useCalendarNoteForm();

    const dayNotes = getNotesForDate(selectedKey);

    const handleSelectDateWithReset = (date: Date) => {
        handleSelectDate(date);
        form.handleCancelEdit();
    };

    const handleAddNote = () => {
        if (!form.validate()) return;
        addNote(selectedKey, form.draftText.trim());
        form.resetAfterSave();
    };

    const handleSaveEdit = () => {
        if (!form.editingId) return;
        if (!form.validate()) return;
        updateNote(selectedKey, form.editingId, form.draftText.trim());
        form.resetAfterSave();
    };

    const handleStartEdit = (note: Note) => {
        form.handleStartEdit(note.id, note.text);
    };

    const handleDeleteForSelected = (noteId: string) => () => {
        createDeleteHandler(selectedKey, noteId)();
    };

    return (
        <div className="font-text overscroll-x-none min-h-screen pb-[28px]">
            <PageHeader title="Calendar" withCard={true}/>

            <main className="mt-[24px] lg:mt-[50px] grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-[20px] lg:gap-[24px] items-start">
                <Calendar
                    year={currentYear}
                    month={currentMonth}
                    selectedDate={selectedDate}
                    datesWithNotes={datesWithNotes}
                    onSelectDate={handleSelectDateWithReset}
                    onPrevMonth={handlePrevMonth}
                    onNextMonth={handleNextMonth}
                />

                <NotesPanel
                    selectedDate={selectedDate}
                    notes={dayNotes}
                    editingId={form.editingId}
                    draftText={form.draftText}
                    showError={form.showError}
                    onDraftChange={form.handleDraftChange}
                    onAdd={handleAddNote}
                    onStartEdit={handleStartEdit}
                    onCancelEdit={form.handleCancelEdit}
                    onSaveEdit={handleSaveEdit}
                    createDeleteHandler={handleDeleteForSelected}
                />
            </main>
        </div>
    );
}