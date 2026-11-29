import { useState, useEffect } from 'react';
import type { TabItem } from '../Tabs/Tabs';

export interface InfoProps {
    tab: string;
    columns: TableColumn[];
    data: TableRow[];
}

export type ColumnType = 'text' | 'date' | 'number' | 'select';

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
        defaultId && tabs.some((t) => t.id === defaultId) ? defaultId : tabs[0].id;
    return tabs.map((tab) => ({ ...tab, selected: tab.id === targetId }));
}

function getStorageKey(customerId: string, tab: string) {
    return `crm-customer-${customerId}-description-${tab}`;
}

function readRows(customerId: string, tab: string): TableRow[] | null {
    try {
        const raw = localStorage.getItem(getStorageKey(customerId, tab));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function writeRows(customerId: string, tab: string, rows: TableRow[]) {
    localStorage.setItem(getStorageKey(customerId, tab), JSON.stringify(rows));
}

function applyOverrides(info: InfoProps[], customerId: string): InfoProps[] {
    return info.map((item) => {
        const overrides = readRows(customerId, item.tab);
        if (!overrides || overrides.length === 0) return item;
        return { ...item, data: [...item.data, ...overrides] };
    });
}

export function useSectionViewModel(
    tabs: TabItem[],
    info: InfoProps[],
    customerId: string
) {
    const [sectionTabs, setSectionTabs] = useState<TabItem[]>(() =>
        ensureSelected(tabs, 'order')
    );
    const [localInfo, setLocalInfo] = useState<InfoProps[]>(() =>
        applyOverrides(info, customerId)
    );
    const [draftRow, setDraftRow] = useState<Record<string, string>>({});
    const [showError, setShowError] = useState(false);

    useEffect(() => {
        setSectionTabs(ensureSelected(tabs, 'order'));
    }, [tabs]);

    useEffect(() => {
        setLocalInfo(applyOverrides(info, customerId));
    }, [info, customerId]);

    const handleSelectTab = (id: string) => {
        setSectionTabs((prev) =>
            prev.map((tab) => ({ ...tab, selected: tab.id === id }))
        );
        setDraftRow({});
        setShowError(false);
    };

    const activeTabInfo = localInfo.find(
        (el) => el.tab === sectionTabs.find((tab) => tab.selected)?.id
    );

    const hasDraft = Object.values(draftRow).some((v) => v.trim() !== '');

    const handleDraftChange = (key: string, value: string) => {
        setDraftRow((prev) => ({ ...prev, [key]: value }));
        if (showError) setShowError(false);
    };

    const handleSaveDraft = () => {
        if (!activeTabInfo) return;

        const allFilled = activeTabInfo.columns.every(
            (col) => (draftRow[col.key] ?? '').trim() !== ''
        );

        if (!allFilled) {
            setShowError(true);
            return;
        }

        const newRow: TableRow = {
            id: `row-${Date.now()}`,
            values: { ...draftRow },
        };

        setLocalInfo((prev) =>
            prev.map((item) =>
                item.tab === activeTabInfo.tab
                    ? { ...item, data: [...item.data, newRow] }
                    : item
            )
        );

        const overrides = readRows(customerId, activeTabInfo.tab) ?? [];
        writeRows(customerId, activeTabInfo.tab, [...overrides, newRow]);

        setDraftRow({});
        setShowError(false);
    };

    return {
        sectionTabs,
        activeTabInfo,
        draftRow,
        showError,
        hasDraft,
        handleSelectTab,
        handleDraftChange,
        handleSaveDraft,
    };
}