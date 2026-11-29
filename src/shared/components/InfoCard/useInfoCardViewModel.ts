import { useState } from 'react';
import type { InfoCardProps, InfoCardRow } from './InfoCard';

export function useInfoCardViewModel(infoCard: InfoCardProps, onSave?: (rows: InfoCardRow[]) => void) {
    const { rows = [] } = infoCard;

    const [isEditing, setIsEditing] = useState(false);
    const [editedValues, setEditedValues] = useState<Record<string, string>>({});

    const startEditing = () => {
        const draft: Record<string, string> = {};
        rows.forEach((row) => {
            draft[row.id] = row.value;
        });
        setEditedValues(draft);
        setIsEditing(true);
    };

    const cancelEditing = () => {
        setEditedValues({});
        setIsEditing(false);
    };

    const saveEditing = () => {
        const updatedRows = rows.map((row) => ({
            ...row,
            value: editedValues[row.id] ?? row.value,
        }));
        onSave?.(updatedRows);
        setIsEditing(false);
        setEditedValues({});
    };

    const handleChange = (id: string, value: string) => {
        setEditedValues((prev) => ({ ...prev, [id]: value }));
    };

    return {
        rows,
        isEditing,
        editedValues,
        startEditing,
        cancelEditing,
        saveEditing,
        handleChange,
    };
}