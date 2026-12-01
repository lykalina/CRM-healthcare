import { useGetCertificatesQuery } from '../certificatesApi';

export function useCertificateListViewModel(onShow: (id: string) => void) {
    const { data, isLoading, isError, refetch } = useGetCertificatesQuery();
    const isEmpty = !isLoading && !isError && (data?.length ?? 0) === 0;

    const handleShow = (id: string) => () => {
        onShow(id);
    };

    return {
        certificates: data ?? [],
        isLoading,
        isError,
        isEmpty,
        refetch,
        handleShow,
    };
}