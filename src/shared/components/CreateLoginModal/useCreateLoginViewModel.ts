
import { useState, useEffect } from 'react';
import type { TabItem } from '../Tabs/Tabs';
import type { InfoProps } from '../Section/useSectionViewModel';

export interface CreatedSection {
    id: string;
    title: string;
    tabs: TabItem[];
    info: InfoProps[];
}

function createDefaultTabs(): TabItem[] {
    return [
        { id: 'details', title: 'Details', selected: false },
        { id: 'orders', title: 'Orders', selected: true },
        { id: 'tickets', title: 'Tickets', selected: false },
        { id: 'mapped', title: 'Mapped rate plan items', selected: false },
        { id: 'history', title: 'Mitting history', selected: false },
        { id: 'recordings', title: 'Call recordings', selected: false },
        { id: 'feedback', title: 'Feedback', selected: false },
    ];
}

function createDefaultInfo(): InfoProps[] {
    return [
        { tab: 'details', columns: [], data: [] },
        {
            tab: 'orders',
            columns: [
                { key: 'createDate', title: 'Create date', placeholder: 'Enter date', type: 'date' },
                { key: 'product', title: 'Product', placeholder: 'Enter name', type: 'text' },
                { key: 'quantity', title: 'Quantity', placeholder: '0', type: 'number' },
                { key: 'productAmount', title: 'Product amount', placeholder: '0', type: 'number' },
                { key: 'totalPaid', title: 'Total paid', placeholder: '0', type: 'number' },
                { key: 'pendingAmount', title: 'Pending amount', placeholder: '0', type: 'number' },
                {
                    key: 'orderStatus',
                    title: 'Order status',
                    placeholder: 'Status',
                    type: 'select',
                    options: ['Shipping', 'Pending', 'Delivered', 'Cancelled'],
                },
            ],
            data: [],
        },
        { tab: 'tickets', columns: [], data: [] },
        {
            tab: 'mapped',
            columns: [
                { key: 'parentProduct', title: 'Parent product name', placeholder: 'Enter name', type: 'text' },
                { key: 'product', title: 'Product name', placeholder: 'Enter name', type: 'text' },
                { key: 'price', title: 'Price', placeholder: '0', type: 'number' },
                { key: 'createDate', title: 'Create date', placeholder: 'Enter date', type: 'date' },
            ],
            data: [],
        },
        { tab: 'history', columns: [], data: [] },
        { tab: 'recordings', columns: [], data: [] },
        { tab: 'feedback', columns: [], data: [] },
    ];
}

export function useCreateLoginViewModel(
    onSave: (section: CreatedSection) => void,
    isOpen: boolean
) {
    const [tabs, setTabs] = useState<TabItem[]>(createDefaultTabs);
    const [info, setInfo] = useState<InfoProps[]>(createDefaultInfo);

    useEffect(() => {
        setTabs(createDefaultTabs());
        setInfo(createDefaultInfo());
    }, [isOpen]);

    const handleSave = () => {
        onSave({
            id: `section-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            title: 'Description',
            tabs,
            info,
        });
    };

    return {
        tabs,
        setTabs,
        info,
        setInfo,
        handleSave,
    };
}
