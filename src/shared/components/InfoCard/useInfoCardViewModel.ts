import { useState } from 'react';
import type { InfoCardProps, InfoCardRow } from './InfoCard';
import {validateInfoValue} from "../../utils/validateInfoValue.ts";

export function useInfoCardViewModel(infoCard: InfoCardProps, onSave?: (rows: InfoCardRow[]) => void) {
    const { rows = [] } = infoCard;

    const [isEditing, setIsEditing] = useState(false);
    const [editedValues, setEditedValues] = useState<Record<string, string>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showError, setShowError] = useState(false);

    const startEditing = () => {
        const draft: Record<string, string> = {};
        rows.forEach((row) => {
            draft[row.id] = row.value;
        });
        setEditedValues(draft);
        setIsEditing(true);
        setErrors({});
        setShowError(false);
    };

    const cancelEditing = () => {
        setEditedValues({});
        setIsEditing(false);
        setErrors({});
        setShowError(false);
    };

    const saveEditing = () => {
        const nextErrors: Record<string, string> = {};

        rows.forEach((row) => {
            const value = editedValues[row.id] ?? '';
            const error = validateInfoValue(row.id, value);
            if (error) nextErrors[row.id] = error;
        });

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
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
        setErrors({});
        setShowError(false);
    };

    const handleChange = (id: string, value: string) => {
        setEditedValues((prev) => ({ ...prev, [id]: value }));
        setErrors((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
        if (showError) setShowError(false);
    };

    return {
        rows,
        isEditing,
        editedValues,
        errors,
        showError,
        startEditing,
        cancelEditing,
        saveEditing,
        handleChange,
    };
}