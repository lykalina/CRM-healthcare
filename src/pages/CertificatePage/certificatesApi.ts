import type {InfoCardProps} from "../../shared/components/InfoCard/InfoCard.tsx";
import {api} from "../../services/api.ts";


export interface CertificateListItem {
    id: string;
    title: string;
}

export interface CertificateStatusNote {
    text: string;
    author: string;
    date: string;
}

export interface CertificateStatus {
    label: string;
    stepsTab: string;
    stepsCount: number;
    note: CertificateStatusNote;
}

export interface CertificateDetailSection {
    id: string;
    title: string;
    type: 'text' | 'collapsible';
    content: string;
}

export interface CertificateDetailsTab {
    id: string;
    title: string;
    sections: CertificateDetailSection[];
}

export interface CertificateDetails {
    tabs: CertificateDetailsTab[];
}

export interface Certificate {
    id: string;
    title: string;
    info: InfoCardProps;
    status: CertificateStatus;
    details: CertificateDetails;
}

export const certificatesApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getCertificates: builder.query<CertificateListItem[], void>({
            query: () => 'c/1dd1-09e0-412b-b6d8',
            providesTags: ['Certificate'],
        }),

        getCertificate: builder.query<Certificate, string>({
            query: () => 'c/1a54-f585-402c-963c',
            providesTags: (_r, _e, id) => [{ type: 'Certificate', id }],
        }),
    }),
});

export const {
    useGetCertificatesQuery,
    useGetCertificateQuery,
} = certificatesApi;