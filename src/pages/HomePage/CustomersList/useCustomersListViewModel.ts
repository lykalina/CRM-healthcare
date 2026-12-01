import { useGetCustomersQuery } from '../../../services/customerApi';

export function useCustomersListViewModel(onShow: (id: number) => void) {
    const { data: customers, isLoading, isError, refetch } = useGetCustomersQuery();

    const isEmpty = !isLoading && !isError && (customers?.length ?? 0) === 0;

    const handleShow = (id: number) => () => {
        onShow(id);
    };

    return {
        customers: customers ?? [],
        isLoading,
        isError,
        isEmpty,
        refetch,
        handleShow,
    };
}