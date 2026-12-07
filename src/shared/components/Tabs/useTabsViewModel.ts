export function useTabsViewModel(onSelect: (id: string) => void) {
    const handleTab = (id: string) => () => {
        onSelect(id);
    };

    return {
        handleTab,
    };
}