import { useState } from 'react';
import type { InfoCardProps, InfoCardRow } from './InfoCard';

export function useInfoCardViewModel(infoCard: InfoCardProps, onSave?: (rows: InfoCardRow[]) => void) {
    const { rows = [] } = infoCard;

    const [isEditing, setIsEditing] = useState(false);
    const [editedValues, setEditedValues] = useState<Record<string, string>>({});
    const [showError, setShowError] = useState(false);

    const startEditing = () => {
        const draft: Record<string, string> = {};
        rows.forEach((row) => {
            draft[row.id] = row.value;
        });
        setEditedValues(draft);
        setIsEditing(true);
        setShowError(false);
    };

    const cancelEditing = () => {
        setEditedValues({});
        setIsEditing(false);
        setShowError(false);
    };

    const saveEditing = () => {
        const hasEmpty = rows.some((row) => (editedValues[row.id] ?? '').trim() === '');
        if (hasEmpty) {
            setShowError(true);
            return;
        }

        const updatedRows = rows.map((row) => ({
            ...row,
            value: editedValues[row.id] ?? row.value,
        }));
        onSave?.(updatedRows);
        setIsEditing(false);
        setEditedValues({});
        setShowError(false);
    };

    const handleChange = (id: string, value: string) => {
        setEditedValues((prev) => ({ ...prev, [id]: value }));
        if (showError) setShowError(false);
    };

    return {
        rows,
        isEditing,
        editedValues,
        showError,
        startEditing,
        cancelEditing,
        saveEditing,
        handleChange,
    };
}