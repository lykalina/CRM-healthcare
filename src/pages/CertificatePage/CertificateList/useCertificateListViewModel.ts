import {useGetCertificatesQuery} from "../certificatesApi.ts";

export function useCertificateListViewModel() {
    const { data, isLoading, isError, refetch } = useGetCertificatesQuery();
    const isEmpty = !isLoading && !isError && (data?.length ?? 0) === 0;

    return {
        certificates: data ?? [],
        isLoading,
        isError,
        isEmpty,
        refetch,
    };
}