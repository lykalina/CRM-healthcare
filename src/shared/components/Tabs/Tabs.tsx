import { useTabsViewModel } from './useTabsViewModel';

export interface TabItem {
    title: string;
    id: string;
    selected: boolean;
}

export interface TabsProps {
    tabs: TabItem[];
    onSelect: (id: string) => void;
}

export default function Tabs({ tabs = [], onSelect }: TabsProps) {
    const { handleTab } = useTabsViewModel(onSelect);

    return (
        <div className="relative overflow-x-auto overflow-y-hidden scrollbar-hide">
            <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-bg-border" />

            <div className="flex text-font-tabs text-[13px] sm:text-[16px] lg:text-[22px] min-w-max relative">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className={`relative z-10 whitespace-nowrap px-[10px] sm:px-[14px] lg:px-[20px] pt-[8px] lg:pt-[10px] pb-[8px] lg:pb-[10px] border-b transition-colors rounded-t-lg ${
                            tab.selected
                                ? 'border-b-bg-primary border-t border-l border-r border-bg-border '
                                : 'border-transparent cursor-pointer text-text-secondary hover:text-text-primary bg-transparent hover:bg-bg-border'
                        }`}
                        onClick={handleTab(tab.id)}
                    >
                        {tab.title}
                    </button>
                ))}
            </div>
        </div>
    );
}