
import { useState, useEffect, useRef } from 'react';
import type { InfoCardProps, InfoCardRow } from '../../../shared/components/InfoCard/InfoCard';
import { useGetCustomerQuery } from '../../../services/customerApi';
import type { CreatedSection } from '../../../shared/components/CreateLoginModal/useCreateLoginViewModel';

const STORAGE_PREFIX = 'crm-customer';

function getStorageKey(customerId: string, block: 'information' | 'master') {
    return `${STORAGE_PREFIX}-${customerId}-${block}`;
}

function getSectionsStorageKey(customerId: string) {
    return `${STORAGE_PREFIX}-${customerId}-description-sections`;
}

function readFromStorage(
    customerId: string,
    block: 'information' | 'master'
): InfoCardRow[] | null {
    try {
        const raw = localStorage.getItem(getStorageKey(customerId, block));

        if (!raw) return null;

        const parsed = JSON.parse(raw);

        return Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function writeToStorage(
    customerId: string,
    block: 'information' | 'master',
    rows: InfoCardRow[]
) {
    localStorage.setItem(
        getStorageKey(customerId, block),
        JSON.stringify(rows)
    );
}

function readSectionsFromStorage(customerId: string): CreatedSection[] {
    try {
        const raw = localStorage.getItem(getSectionsStorageKey(customerId));

        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);

        return Array.isArray(parsed) ? parsed as CreatedSection[] : [];
    } catch {
        return [];
    }
}

function writeSectionsToStorage(
    customerId: string,
    sections: CreatedSection[]
) {
    try {
        localStorage.setItem(
            getSectionsStorageKey(customerId),
            JSON.stringify(sections)
        );
    } catch {
        return;
    }
}

function applyLocalOverrides(
    card: InfoCardProps | undefined,
    overrides: InfoCardRow[] | null
): InfoCardProps | undefined {
    if (!card || !overrides) return card;

    return { ...card, rows: overrides };
}

export function useCustomerInformationViewModel(
    customerId: string,
    sectionToAdd: CreatedSection | null,
    onSectionAdded: () => void
) {
    const { data, isLoading, isError, refetch } = useGetCustomerQuery(customerId);

    const [information, setInformation] = useState<InfoCardProps | undefined>();
    const [master, setMaster] = useState<InfoCardProps | undefined>();
    const [sections, setSections] = useState<CreatedSection[]>([]);

    const processedSectionId = useRef<string | null>(null);

    useEffect(() => {
        if (!data) return;

        const infoOverrides = readFromStorage(customerId, 'information');
        const masterOverrides = readFromStorage(customerId, 'master');

        setInformation(applyLocalOverrides(data.information, infoOverrides));
        setMaster(applyLocalOverrides(data.master, masterOverrides));

        const defaultSection: CreatedSection = {
            id: 'default',
            title: data.description?.title ?? 'Description',
            tabs: data.description?.tabs ?? [],
            info: data.description?.info ?? [],
        };

        const savedSections = readSectionsFromStorage(customerId);

        setSections([
            defaultSection,
            ...savedSections,
        ]);
    }, [data, customerId]);

    useEffect(() => {
        if (!sectionToAdd || !data?.description) return;

        if (processedSectionId.current === sectionToAdd.id) return;

        processedSectionId.current = sectionToAdd.id;

        const savedSections = readSectionsFromStorage(customerId);

        const alreadyExists = savedSections.some(
            (section) => section.id === sectionToAdd.id
        );

        if (alreadyExists) {
            onSectionAdded();
            return;
        }

        const updatedSections = [
            ...savedSections,
            sectionToAdd,
        ];

        writeSectionsToStorage(customerId, updatedSections);

        setSections((prev) => [
            ...prev.filter((section) => section.id !== sectionToAdd.id),
            sectionToAdd,
        ]);

        onSectionAdded();
    }, [sectionToAdd, data, customerId, onSectionAdded]);

    const handleSaveInformation = (rows: InfoCardRow[]) => {
        setInformation((prev) => (prev ? { ...prev, rows } : prev));
        writeToStorage(customerId, 'information', rows);
    };

    const handleSaveMaster = (rows: InfoCardRow[]) => {
        setMaster((prev) => (prev ? { ...prev, rows } : prev));
        writeToStorage(customerId, 'master', rows);
    };

    return {
        customerId,
        information,
        master,
        description: data?.description,
        sections,
        isLoading,
        isError,
        refetch,
        handleSaveInformation,
        handleSaveMaster,
    };
}
