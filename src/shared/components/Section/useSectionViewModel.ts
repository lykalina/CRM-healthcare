import { useState, useEffect } from 'react';
import type {
    ChangeEventHandler,
    KeyboardEventHandler,
} from 'react';
import type { TabItem } from '../Tabs/Tabs';
import {hasLetters, isOnlyPunctuation, toDisplayDate, toInputDate, todayISO} from "../../utils/validateInfoValue.ts";

export interface InfoProps {
    tab: string;
    columns: TableColumn[];
    data: TableRow[];
}

export type ColumnType = 'text' | 'date' | 'number' | 'select';
export type SectionMode = 'add' | 'delete' | 'change';
export type SectionSaveMode = 'local' | 'external';

export interface TableColumn {
    key: string;
    title: string;
    placeholder: string;
    type?: ColumnType;
    options?: string[];
}

export interface TableRow {
    id: string;
    values: Record<string, string>;
}

const MODE_LABELS: Record<SectionMode, string> = {
    add: 'Add',
    delete: 'Delete',
    change: 'Change',
};

function ensureSelected(tabs: TabItem[], defaultId?: string): TabItem[] {
    if (tabs.length === 0) return tabs;
    if (tabs.some((tab) => tab.selected)) return tabs;
    const targetId =
        defaultId && tabs.some((tab) => tab.id === defaultId)
            ? defaultId
            : tabs[0].id;
    return tabs.map((tab) => ({ ...tab, selected: tab.id === targetId }));
}

function getStorageKey(customerId: string, tab: string, kind: 'added' | 'deleted' | 'changed'): string {
    return `crm-customer-${customerId}-description-${tab}-${kind}`;
}

function readRows(customerId: string, tab: string, kind: 'added' | 'deleted' | 'changed'): TableRow[] {
    try {
        const raw = localStorage.getItem(getStorageKey(customerId, tab, kind));
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeRows(customerId: string, tab: string, kind: 'added' | 'deleted' | 'changed', rows: TableRow[]): void {
    try {
        localStorage.setItem(getStorageKey(customerId, tab, kind), JSON.stringify(rows));
    } catch {
        return;
    }
}



function applyOverrides(info: InfoProps[], customerId: string): InfoProps[] {
    return info.map((item) => {
        const added = readRows(customerId, item.tab, 'added');
        const changed = readRows(customerId, item.tab, 'changed');
        const deleted = readRows(customerId, item.tab, 'deleted');

        const changedMap = new Map(changed.map((row) => [row.id, row]));
        const deletedIds = new Set(deleted.map((row) => row.id));

        const data = [...item.data, ...added]
            .filter((row) => !deletedIds.has(row.id))
            .map((row) => {
                const patch = changedMap.get(row.id);
                return patch
                    ? { ...row, values: { ...row.values, ...patch.values } }
                    : row;
            });

        return { ...item, data };
    });
}

export function useSectionTabs(tabs: TabItem[]) {
    const [sectionTabs, setSectionTabs] = useState<TabItem[]>(() =>
        ensureSelected(tabs, 'order')
    );

    useEffect(() => {
        setSectionTabs(ensureSelected(tabs, 'order'));
    }, [tabs]);

    const handleSelectTab = (id: string) => {
        setSectionTabs((prev) =>
            prev.map((tab) => ({ ...tab, selected: tab.id === id }))
        );
    };

    const selectedTabId = sectionTabs.find((tab) => tab.selected)?.id;

    return { sectionTabs, selectedTabId, handleSelectTab };
}

export function useSectionMode(onModeChange?: () => void) {
    const [mode, setMode] = useState<SectionMode>('add');

    const handleModeChange = (newMode: SectionMode) => {
        setMode(newMode);
        onModeChange?.();
    };

    const modeItems = (Object.keys(MODE_LABELS) as SectionMode[]).map((item) => ({
        id: item,
        label: MODE_LABELS[item],
        onClick: () => handleModeChange(item),
    }));

    return { mode, modeLabels: MODE_LABELS, modeItems, handleModeChange };
}

function isValidValue(value: string, type?: ColumnType, options?: string[]): boolean {
    const trimmed = value.trim();
    if (trimmed === '') return false;
    if (isOnlyPunctuation(trimmed)) return false;

    if (type === 'number') {
        return /^(0|[1-9]\d*)$/.test(trimmed);
    }

    if (type === 'date') {
        const iso = toInputDate(trimmed);
        if (!iso) return false;
        const date = new Date(iso);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
    }

    if (type === 'select') {
        if (!options || options.length === 0) return false;
        return options.includes(trimmed);
    }

    return hasLetters(trimmed);
}

export function useSectionStorage(
    info: InfoProps[],
    customerId: string,
    saveMode: SectionSaveMode,
    selectedTabId: string | undefined,
    onInfoChange?: (info: InfoProps[]) => void
) {
    const [localInfo, setLocalInfo] = useState<InfoProps[]>(() =>
        saveMode === 'local' ? applyOverrides(info, customerId) : info
    );

    useEffect(() => {
        setLocalInfo(saveMode === 'local' ? applyOverrides(info, customerId) : info);
    }, [info, customerId, saveMode]);

    const activeTabInfo = localInfo.find((item) => item.tab === selectedTabId);

    const updateInfo = (nextInfo: InfoProps[]) => {
        setLocalInfo(nextInfo);
        onInfoChange?.(nextInfo);
    };

    return { localInfo, updateInfo, activeTabInfo, readRows, writeRows };
}

export function useSectionDelete(
    activeTabInfo: InfoProps | undefined,
    customerId: string,
    saveMode: SectionSaveMode,
    localInfo: InfoProps[],
    updateInfo: (info: InfoProps[]) => void
) {
    const handleDeleteRow = (rowId: string) => {
        if (!activeTabInfo) return;

        updateInfo(
            localInfo.map((item) =>
                item.tab === activeTabInfo.tab
                    ? { ...item, data: item.data.filter((r) => r.id !== rowId) }
                    : item
            )
        );

        if (saveMode === 'local') {
            const tab = activeTabInfo.tab;
            const added = readRows(customerId, tab, 'added');
            const changed = readRows(customerId, tab, 'changed');

            if (added.some((r) => r.id === rowId)) {
                writeRows(customerId, tab, 'added', added.filter((r) => r.id !== rowId));
            } else {
                const deleted = readRows(customerId, tab, 'deleted');
                if (!deleted.some((r) => r.id === rowId)) {
                    writeRows(customerId, tab, 'deleted', [
                        ...deleted,
                        { id: rowId, values: {} },
                    ]);
                }
            }

            writeRows(customerId, tab, 'changed', changed.filter((r) => r.id !== rowId));
        }
    };

    const getDeleteRowHandler = (rowId: string) => () => handleDeleteRow(rowId);

    return { getDeleteRowHandler };
}

export function useSectionDraft(
    activeTabInfo: InfoProps | undefined,
    customerId: string,
    saveMode: SectionSaveMode,
    localInfo: InfoProps[],
    updateInfo: (info: InfoProps[]) => void
) {
    const [draftRow, setDraftRow] = useState<Record<string, string>>({});
    const [showError, setShowError] = useState(false);

    const hasDraft = Object.values(draftRow).some((v) => v.trim() !== '');

    const handleDraftChange = (key: string, value: string) => {
        const column = activeTabInfo?.columns.find((c) => c.key === key);
        const normalized = column?.type === 'date' ? toDisplayDate(value) : value;
        setDraftRow((prev) => ({ ...prev, [key]: normalized }));
        if (showError) setShowError(false);
    };

    const getDraftInputHandler = (key: string): ChangeEventHandler<HTMLInputElement> => {
        return (event) => {
            const value = event.currentTarget.value;
            const column = activeTabInfo?.columns.find((c) => c.key === key);
            if (column?.type === 'number') {
                if (value.startsWith('-')) return;
                if (/^0\d/.test(value)) return;
                if (value.includes('.')) return;
            }
            handleDraftChange(key, value);
        };
    };

    const getDraftInputKeyDownHandler = (type?: ColumnType): KeyboardEventHandler<HTMLInputElement> => {
        return (event) => {
            if (type === 'number' && (event.key === '-' || event.key === '−' || event.key === 'Subtract')) {
                event.preventDefault();
            }
        };
    };

    const getDraftSelectHandler = (key: string): ChangeEventHandler<HTMLSelectElement> => {
        return (event) => {
            handleDraftChange(key, event.currentTarget.value);
        };
    };

    const handleSaveDraft = () => {
        if (!activeTabInfo) return;

        const allValid = activeTabInfo.columns.every((col) =>
            isValidValue(draftRow[col.key] ?? '', col.type, col.options)
        );

        if (!allValid) {
            setShowError(true);
            return;
        }

        const newRow: TableRow = {
            id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            values: { ...draftRow },
        };

        updateInfo(
            localInfo.map((item) =>
                item.tab === activeTabInfo.tab
                    ? { ...item, data: [...item.data, newRow] }
                    : item
            )
        );

        if (saveMode === 'local') {
            const added = readRows(customerId, activeTabInfo.tab, 'added');
            writeRows(customerId, activeTabInfo.tab, 'added', [...added, newRow]);
        }

        setDraftRow({});
        setShowError(false);
    };

    const reset = () => {
        setDraftRow({});
        setShowError(false);
    };

    return {
        draftRow,
        hasDraft,
        showError,
        getDraftInputHandler,
        getDraftSelectHandler,
        getDraftInputKeyDownHandler,
        handleSaveDraft,
        reset,
    };
}

export function useSectionEdit(
    activeTabInfo: InfoProps | undefined,
    customerId: string,
    saveMode: SectionSaveMode,
    localInfo: InfoProps[],
    updateInfo: (info: InfoProps[]) => void
) {
    const [editedRows, setEditedRows] = useState<Record<string, Record<string, string>>>({});
    const [showError, setShowError] = useState(false);

    const handleEditRowChange = (rowId: string, key: string, value: string) => {
        const column = activeTabInfo?.columns.find((c) => c.key === key);
        const normalized = column?.type === 'date' ? toDisplayDate(value) : value;
        setEditedRows((prev) => ({
            ...prev,
            [rowId]: { ...prev[rowId], [key]: normalized },
        }));
        if (showError) setShowError(false);
    };

    const getEditRowChangeHandler = (rowId: string, key: string): ChangeEventHandler<HTMLInputElement> => {
        return (event) => {
            const value = event.currentTarget.value;
            const column = activeTabInfo?.columns.find((c) => c.key === key);
            if (column?.type === 'number') {
                if (value.startsWith('-')) return;
                if (/^0\d/.test(value)) return;
                if (value.includes('.')) return;
            }
            handleEditRowChange(rowId, key, value);
        };
    };

    const getEditRowSelectHandler = (rowId: string, key: string): ChangeEventHandler<HTMLSelectElement> => {
        return (event) => {
            handleEditRowChange(rowId, key, event.currentTarget.value);
        };
    };

    const getEditRowKeyDownHandler = (type?: ColumnType): KeyboardEventHandler<HTMLInputElement> => {
        return (event) => {
            if (type === 'number' && (event.key === '-' || event.key === '−' || event.key === 'Subtract')) {
                event.preventDefault();
            }
        };
    };

    const handleSaveChanges = () => {
        if (!activeTabInfo) return;

        for (const row of activeTabInfo.data) {
            const edits = editedRows[row.id];
            if (!edits) continue;

            for (const col of activeTabInfo.columns) {
                const value = edits[col.key];
                if (value !== undefined && !isValidValue(value, col.type, col.options)) {
                    setShowError(true);
                    return;
                }
            }
        }

        updateInfo(
            localInfo.map((item) => {
                if (item.tab !== activeTabInfo.tab) return item;
                return {
                    ...item,
                    data: item.data.map((row) => {
                        const patch = editedRows[row.id];
                        return patch
                            ? { ...row, values: { ...row.values, ...patch } }
                            : row;
                    }),
                };
            })
        );

        if (saveMode === 'local') {
            const tab = activeTabInfo.tab;
            const changed = readRows(customerId, tab, 'changed');
            const added = readRows(customerId, tab, 'added');

            const changedMap = new Map(changed.map((r) => [r.id, r]));
            const addedMap = new Map(added.map((r) => [r.id, r]));

            Object.entries(editedRows).forEach(([rowId, patch]) => {
                const addedRow = addedMap.get(rowId);
                if (addedRow) {
                    addedMap.set(rowId, {
                        ...addedRow,
                        values: { ...addedRow.values, ...patch },
                    });
                    changedMap.delete(rowId);
                    return;
                }
                const existing = changedMap.get(rowId);
                changedMap.set(rowId, {
                    id: rowId,
                    values: { ...(existing?.values ?? {}), ...patch },
                });
            });

            writeRows(customerId, tab, 'changed', Array.from(changedMap.values()));
            writeRows(customerId, tab, 'added', Array.from(addedMap.values()));
        }

        setEditedRows({});
        setShowError(false);
    };

    const reset = () => {
        setEditedRows({});
        setShowError(false);
    };

    return {
        editedRows,
        showError,
        getEditRowChangeHandler,
        getEditRowSelectHandler,
        getEditRowKeyDownHandler,
        handleSaveChanges,
        reset,
    };
}

export { todayISO, toInputDate };