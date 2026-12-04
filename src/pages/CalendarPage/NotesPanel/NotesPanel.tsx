
import { MONTH_NAMES, type Note } from '../../../shared/components/Calendar/useCalendarViewModel.ts';
import Button from '../../../shared/components/Button/Button.tsx';
import TextButton from '../../../shared/components/TextButton/TextButton.tsx';
import { useNotesPanelHandlers } from './useNotesPanelHandlers';

interface NotesPanelProps {
    selectedDate: Date;
    notes: Note[];
    editingId: string | null;
    draftText: string;
    showError: boolean;
    onDraftChange: (value: string) => void;
    onAdd: () => void;
    onStartEdit: (note: Note) => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    createDeleteHandler: (noteId: string) => () => void;
}

export default function NotesPanel({
                                       selectedDate,
                                       notes,
                                       editingId,
                                       draftText,
                                       showError,
                                       onDraftChange,
                                       onAdd,
                                       onStartEdit,
                                       onCancelEdit,
                                       onSaveEdit,
                                       createDeleteHandler,
                                   }: NotesPanelProps) {
    const {
        handleDraftChange,
        createStartEditHandler,
    } = useNotesPanelHandlers({
        onDraftChange,
        onStartEdit,
    });

    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = MONTH_NAMES[selectedDate.getMonth()];
    const year = selectedDate.getFullYear();

    function renderNote(note: Note) {
        return (
            <li
                key={note.id}
                className="bg-bg-primary rounded-[8px] p-[10px] flex flex-col gap-[6px]"
            >
                {editingId === note.id ? (
                    <>
                        <textarea
                            value={draftText}
                            onChange={handleDraftChange}
                            rows={3}
                            className="w-full border border-bg-border rounded px-2 py-1 text-[14px] resize-none"
                        />

                        {showError && (
                            <span className="text-red-500 text-[12px]">
                                Note cannot be empty
                            </span>
                        )}

                        <div className="flex gap-[8px] justify-end">
                            <Button
                                title="Cancel"
                                icon={false}
                                onClick={onCancelEdit}
                            />
                            <Button
                                title="Save"
                                icon={false}
                                onClick={onSaveEdit}
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <p className="text-[14px] text-text-primary whitespace-pre-line break-words">
                            {note.text}
                        </p>

                        <div className="flex gap-[8px] justify-end">
                            <TextButton onClick={createStartEditHandler(note)}>
                                Edit
                            </TextButton>

                            <TextButton
                                variant="danger"
                                onClick={createDeleteHandler(note.id)}
                            >
                                Delete
                            </TextButton>
                        </div>
                    </>
                )}
            </li>
        );
    }

    return (
        <div className="bg-bg-card rounded-[10px] p-[16px] lg:p-[20px] w-full flex flex-col gap-[16px]">
            <h2 className="text-[18px] lg:text-[22px] font-bold text-text-primary">
                {day} {month} {year}
            </h2>

            {notes.length > 0 ? (
                <ul className="flex flex-col gap-[8px]">
                    {notes.map(renderNote)}
                </ul>
            ) : (
                <p className="text-text-secondary text-[14px]">
                    No notes for this day
                </p>
            )}

            {editingId === null && (
                <div className="flex flex-col gap-[8px] mt-auto">
                    <textarea
                        value={draftText}
                        onChange={handleDraftChange}
                        rows={3}
                        placeholder="Add a note..."
                        className="w-full border border-bg-border rounded px-2 py-1 text-[14px] resize-none placeholder:text-text-secondary"
                    />

                    {showError && (
                        <span className="text-red-500 text-[12px]">
                            Note cannot be empty
                        </span>
                    )}

                    <div className="flex justify-end">
                        <Button
                            title="Add note"
                            icon={false}
                            onClick={onAdd}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
