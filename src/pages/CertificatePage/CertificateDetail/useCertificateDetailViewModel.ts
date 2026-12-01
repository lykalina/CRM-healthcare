import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { InfoCardProps, InfoCardRow } from '../../../shared/components/InfoCard/InfoCard';
import { useGetCertificateQuery } from '../certificatesApi';

function getStorageKey(certificateId: string) {
    return `crm-certificate-${certificateId}-info`;
}

function readRows(certificateId: string): InfoCardRow[] | null {
    try {
        const raw = localStorage.getItem(getStorageKey(certificateId));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function writeRows(certificateId: string, rows: InfoCardRow[]) {
    localStorage.setItem(getStorageKey(certificateId), JSON.stringify(rows));
}

function applyOverrides(
    card: InfoCardProps | undefined,
    overrides: InfoCardRow[] | null
): InfoCardProps | undefined {
    if (!card) return card;
    if (!overrides) return card;
    return { ...card, rows: overrides };
}

export function useCertificateDetailViewModel() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const certificateId = id ?? '';

    const { data, isLoading, isError, refetch } = useGetCertificateQuery(certificateId, {
        skip: !certificateId,
    });

    const [infoCard, setInfoCard] = useState<InfoCardProps | undefined>(undefined);
    const [activeDetailTab, setActiveDetailTab] = useState<string>('general');

    useEffect(() => {
        if (!data) return;
        const overrides = readRows(certificateId);
        setInfoCard(applyOverrides(data.info, overrides));
    }, [data, certificateId]);

    const handleSaveInfo = (rows: InfoCardRow[]) => {
        setInfoCard((prev) => (prev ? { ...prev, rows } : prev));
        writeRows(certificateId, rows);
    };

    const handleClose = () => {
        navigate('/certificates');
    };

    const handleTabChange = (tabId: string) => () => {
        setActiveDetailTab(tabId);
    };

    const activeTabData = data?.details?.tabs.find((t) => t.id === activeDetailTab);
    const activeSections = activeTabData?.sections ?? [];

    return {
        certificateId,
        certificate: data,
        infoCard: infoCard ?? data?.info,
        isLoading,
        isError,
        refetch,
        activeDetailTab,
        activeSections,
        handleSaveInfo,
        handleClose,
        handleTabChange,
    };
}