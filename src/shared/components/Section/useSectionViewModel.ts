
import { useState, useEffect } from 'react';
import type {
    ChangeEventHandler,
    KeyboardEventHandler,
} from 'react';
import type { TabItem } from '../Tabs/Tabs';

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

function ensureSelected(tabs: TabItem[], defaultId?: string): TabItem[] {
    if (tabs.length === 0) return tabs;
    if (tabs.some((tab) => tab.selected)) return tabs;

    const targetId =
        defaultId && tabs.some((tab) => tab.id === defaultId)
            ? defaultId
            : tabs[0].id;

    return tabs.map((tab) => ({
        ...tab,
        selected: tab.id === targetId,
    }));
}

function getStorageKey(
    customerId: string,
    tab: string,
    kind: 'added' | 'deleted' | 'changed'
): string {
    return `crm-customer-${customerId}-description-${tab}-${kind}`;
}

function readRows(
    customerId: string,
    tab: string,
    kind: 'added' | 'deleted' | 'changed'
): TableRow[] {
    try {
        const raw = localStorage.getItem(getStorageKey(customerId, tab, kind));

        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);

        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeRows(
    customerId: string,
    tab: string,
    kind: 'added' | 'deleted' | 'changed',
    rows: TableRow[]
): void {
    try {
        localStorage.setItem(
            getStorageKey(customerId, tab, kind),
            JSON.stringify(rows)
        );
    } catch {
        return;
    }
}

function isValidValue(value: string, type?: ColumnType): boolean {
    if (value.trim() === '') return false;

    if (type === 'number') {
        if (/^0\d/.test(value)) return false;
        if (/^\./.test(value)) return false;
        if (/\.$/.test(value)) return false;

        const number = Number(value);

        return Number.isFinite(number) && number >= 0;
    }

    return true;
}

function applyOverrides(info: InfoProps[], customerId: string): InfoProps[] {
    return info.map((item) => {
        const added = readRows(customerId, item.tab, 'added');
        const changed = readRows(customerId, item.tab, 'changed');
        const deleted = readRows(customerId, item.tab, 'deleted');

        const changedMap = new Map(
            changed.map((row) => [row.id, row])
        );

        const deletedIds = new Set(
            deleted.map((row) => row.id)
        );

        const data = [...item.data, ...added]
            .filter((row) => !deletedIds.has(row.id))
            .map((row) => {
                const patch = changedMap.get(row.id);

                return patch
                    ? {
                        ...row,
                        values: {
                            ...row.values,
                            ...patch.values,
                        },
                    }
                    : row;
            });

        return {
            ...item,
            data,
        };
    });
}

const MODE_LABELS: Record<SectionMode, string> = {
    add: 'Add',
    delete: 'Delete',
    change: 'Change',
};

export function useSectionViewModel(
    tabs: TabItem[],
    info: InfoProps[],
    customerId: string,
    onInfoChange?: (info: InfoProps[]) => void,
    saveMode: SectionSaveMode = 'local'
) {
    const [sectionTabs, setSectionTabs] = useState<TabItem[]>(() =>
        ensureSelected(tabs, 'order')
    );

    const [localInfo, setLocalInfo] = useState<InfoProps[]>(() =>
        saveMode === 'local' ? applyOverrides(info, customerId) : info
    );

    const [mode, setMode] = useState<SectionMode>('add');
    const [draftRow, setDraftRow] = useState<Record<string, string>>({});
    const [editedRows, setEditedRows] = useState<
        Record<string, Record<string, string>>
    >({});
    const [showError, setShowError] = useState(false);

    useEffect(() => {
        setSectionTabs(ensureSelected(tabs, 'order'));
    }, [tabs]);

    useEffect(() => {
        setLocalInfo(
            saveMode === 'local'
                ? applyOverrides(info, customerId)
                : info
        );
    }, [info, customerId, saveMode]);

    const activeTabInfo = localInfo.find(
        (item) =>
            item.tab === sectionTabs.find((tab) => tab.selected)?.id
    );

    const hasDraft = Object.values(draftRow).some(
        (value) => value.trim() !== ''
    );

    const handleSelectTab = (id: string) => {
        setSectionTabs((prev) =>
            prev.map((tab) => ({
                ...tab,
                selected: tab.id === id,
            }))
        );

        setDraftRow({});
        setEditedRows({});
        setShowError(false);
    };

    const handleModeChange = (newMode: SectionMode) => {
        setMode(newMode);
        setDraftRow({});
        setEditedRows({});
        setShowError(false);
    };

    const handleDraftChange = (key: string, value: string) => {
        setDraftRow((prev) => ({
            ...prev,
            [key]: value,
        }));

        if (showError) setShowError(false);
    };

    const getDraftInputHandler = (
        key: string
    ): ChangeEventHandler<HTMLInputElement> => {
        return (event) => {
            const value = event.currentTarget.value;
            const column = activeTabInfo?.columns.find((col) => col.key === key);

            if (column?.type === 'number') {
                if (value.startsWith('-')) return;
                if (/^0\d/.test(value)) return;
            }

            handleDraftChange(key, value);
        };
    };

    const getDraftInputKeyDownHandler = (
        type?: ColumnType
    ): KeyboardEventHandler<HTMLInputElement> => {
        return (event) => {
            if (
                type === 'number' &&
                (event.key === '-' ||
                    event.key === '−' ||
                    event.key === 'Subtract')
            ) {
                event.preventDefault();
            }
        };
    };

    const getDraftSelectHandler = (
        key: string
    ): ChangeEventHandler<HTMLSelectElement> => {
        return (event) => {
            handleDraftChange(key, event.currentTarget.value);
        };
    };

    const handleSaveDraft = () => {
        if (!activeTabInfo) return;

        const allValid = activeTabInfo.columns.every((col) =>
            isValidValue(draftRow[col.key] ?? '', col.type)
        );

        if (!allValid) {
            setShowError(true);
            return;
        }

        const newRow: TableRow = {
            id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            values: { ...draftRow },
        };

        const nextInfo = localInfo.map((item) =>
            item.tab === activeTabInfo.tab
                ? {
                    ...item,
                    data: [...item.data, newRow],
                }
                : item
        );

        setLocalInfo(nextInfo);
        onInfoChange?.(nextInfo);

        if (saveMode === 'local') {
            const added = readRows(customerId, activeTabInfo.tab, 'added');

            writeRows(
                customerId,
                activeTabInfo.tab,
                'added',
                [...added, newRow]
            );
        }

        setDraftRow({});
        setShowError(false);
    };

    const handleDeleteRow = (rowId: string) => {
        if (!activeTabInfo) return;

        const nextInfo = localInfo.map((item) =>
            item.tab === activeTabInfo.tab
                ? {
                    ...item,
                    data: item.data.filter((row) => row.id !== rowId),
                }
                : item
        );

        setLocalInfo(nextInfo);
        onInfoChange?.(nextInfo);

        if (saveMode === 'local') {
            const added = readRows(customerId, activeTabInfo.tab, 'added');
            const changed = readRows(customerId, activeTabInfo.tab, 'changed');

            if (added.some((row) => row.id === rowId)) {
                writeRows(
                    customerId,
                    activeTabInfo.tab,
                    'added',
                    added.filter((row) => row.id !== rowId)
                );
            } else {
                const deleted = readRows(customerId, activeTabInfo.tab, 'deleted');

                if (!deleted.some((row) => row.id === rowId)) {
                    writeRows(
                        customerId,
                        activeTabInfo.tab,
                        'deleted',
                        [...deleted, { id: rowId, values: {} }]
                    );
                }
            }

            writeRows(
                customerId,
                activeTabInfo.tab,
                'changed',
                changed.filter((row) => row.id !== rowId)
            );
        }

        setEditedRows((prev) => {
            const next = { ...prev };
            delete next[rowId];
            return next;
        });
    };

    const getDeleteRowHandler = (rowId: string) => {
        return () => handleDeleteRow(rowId);
    };

    const handleEditRowChange = (
        rowId: string,
        key: string,
        value: string
    ) => {
        setEditedRows((prev) => ({
            ...prev,
            [rowId]: {
                ...prev[rowId],
                [key]: value,
            },
        }));

        if (showError) setShowError(false);
    };

    const getEditRowChangeHandler = (
        rowId: string,
        key: string
    ): ChangeEventHandler<HTMLInputElement> => {
        return (event) => {
            const value = event.currentTarget.value;
            const column = activeTabInfo?.columns.find((col) => col.key === key);

            if (column?.type === 'number') {
                if (value.startsWith('-')) return;
                if (/^0\d/.test(value)) return;
            }

            handleEditRowChange(rowId, key, value);
        };
    };

    const getEditRowSelectHandler = (
        rowId: string,
        key: string
    ): ChangeEventHandler<HTMLSelectElement> => {
        return (event) => {
            handleEditRowChange(rowId, key, event.currentTarget.value);
        };
    };

    const getEditRowKeyDownHandler = (
        type?: ColumnType
    ): KeyboardEventHandler<HTMLInputElement> => {
        return (event) => {
            if (
                type === 'number' &&
                (event.key === '-' ||
                    event.key === '−' ||
                    event.key === 'Subtract')
            ) {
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

                if (
                    value !== undefined &&
                    !isValidValue(value, col.type)
                ) {
                    setShowError(true);
                    return;
                }
            }
        }

        const nextInfo = localInfo.map((item) => {
            if (item.tab !== activeTabInfo.tab) return item;

            return {
                ...item,
                data: item.data.map((row) => {
                    const edits = editedRows[row.id];

                    return edits
                        ? {
                            ...row,
                            values: {
                                ...row.values,
                                ...edits,
                            },
                        }
                        : row;
                }),
            };
        });

        setLocalInfo(nextInfo);
        onInfoChange?.(nextInfo);

        if (saveMode === 'local') {
            const changed = readRows(customerId, activeTabInfo.tab, 'changed');
            const added = readRows(customerId, activeTabInfo.tab, 'added');

            const changedMap = new Map(
                changed.map((row) => [row.id, row])
            );

            const addedMap = new Map(
                added.map((row) => [row.id, row])
            );

            Object.entries(editedRows).forEach(([rowId, edits]) => {
                const addedRow = addedMap.get(rowId);

                if (addedRow) {
                    addedMap.set(rowId, {
                        ...addedRow,
                        values: {
                            ...addedRow.values,
                            ...edits,
                        },
                    });

                    changedMap.delete(rowId);
                    return;
                }

                const existing = changedMap.get(rowId);

                changedMap.set(rowId, {
                    id: rowId,
                    values: {
                        ...(existing?.values ?? {}),
                        ...edits,
                    },
                });
            });

            writeRows(
                customerId,
                activeTabInfo.tab,
                'changed',
                Array.from(changedMap.values())
            );

            writeRows(
                customerId,
                activeTabInfo.tab,
                'added',
                Array.from(addedMap.values())
            );
        }

        setEditedRows({});
        setShowError(false);
    };

    const modeItems = (
        Object.keys(MODE_LABELS) as SectionMode[]
    ).map((item) => ({
        id: item,
        label: MODE_LABELS[item],
        onClick: () => handleModeChange(item),
    }));

    return {
        sectionTabs,
        activeTabInfo,
        mode,
        modeLabels: MODE_LABELS,
        modeItems,
        draftRow,
        editedRows,
        showError,
        hasDraft,
        handleSelectTab,
        handleModeChange,
        handleSaveDraft,
        handleSaveChanges,
        getDraftInputHandler,
        getDraftSelectHandler,
        getDraftInputKeyDownHandler,
        getDeleteRowHandler,
        getEditRowChangeHandler,
        getEditRowSelectHandler,
        getEditRowKeyDownHandler,
    };
}
