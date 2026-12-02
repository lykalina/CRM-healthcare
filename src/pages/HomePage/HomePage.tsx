
import { useState, useCallback } from 'react';
import Tabs from '../../shared/components/Tabs/Tabs';
import CustomersList from './CustomersList/CustomersList';
import CustomerInformation from './CustomerInformation/CustomerInformation';
import { useHomeTabsViewModel } from './useHomeTabsViewModel';
import { useSelectedCustomerViewModel } from './useSelectedCustomerViewModel';
import PageHeader from '../../shared/components/PageHeader/PageHeader';
import Button from '../../shared/components/Button/Button';
import DropdownButton from '../../shared/components/DropdownButton/DropdownButton';
import { useGetCustomerQuery } from '../../services/customerApi';
import { useGetCurrentUserQuery } from '../../services/userApi';
import SendEmailModal from '../../shared/components/SendEmailModal/SendEmailModal';
import CreateLoginModal from '../../shared/components/CreateLoginModal/CreateLoginModal';
import type { CreatedSection } from '../../shared/components/CreateLoginModal/useCreateLoginViewModel';

export default function HomePage() {
    const { tabs, activeTab, handleSelectTab } = useHomeTabsViewModel();

    const { selectedCustomerId, handleShowCustomer } = useSelectedCustomerViewModel({
        onNavigateToInformation: () => handleSelectTab('information'),
    });

    const [isEmailOpen, setIsEmailOpen] = useState(false);
    const [isCreateLoginOpen, setIsCreateLoginOpen] = useState(false);
    const [sectionToAdd, setSectionToAdd] = useState<CreatedSection | null>(null);

    const isInformation = activeTab?.id === 'information' && !!selectedCustomerId;

    const { data: customer } = useGetCustomerQuery(selectedCustomerId ?? '', {
        skip: !isInformation,
    });

    const { data: currentUser } = useGetCurrentUserQuery(undefined, {
        skip: !isInformation,
    });

    const initialTo =
        customer?.master?.rows?.find((r) => r.id === 'email')?.value ?? '';

    const initialFrom = currentUser
        ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
        : '';

    const handleOpenEmail = () => {
        setIsEmailOpen(true);
    };

    const handleCloseEmail = () => {
        setIsEmailOpen(false);
    };

    const handleOpenCreateLogin = () => {
        setIsCreateLoginOpen(true);
    };

    const handleCloseCreateLogin = () => {
        setIsCreateLoginOpen(false);
    };

    const handleCreateSection = (section: CreatedSection) => {
        setSectionToAdd(section);
    };

    const handleSectionAdded = useCallback(() => {
        setSectionToAdd(null);
    }, []);

    const customizeItems = [
        {
            id: 'create-login',
            label: 'Create login',
            onClick: handleOpenCreateLogin,
        },
    ];

    return (
        <div className="font-text overscroll-x-none min-h-screen pb-[28px] pt-[60px] lg:pt-[50px]">
            <PageHeader
                title={activeTab?.title ?? ''}
                subtitle={
                    isInformation ? (
                        <>Customer ID: <span>{selectedCustomerId}</span></>
                    ) : undefined
                }
                actions={
                    isInformation ? (
                        <>
                            <Button
                                title="Send email"
                                icon={false}
                                onClick={handleOpenEmail}
                            />

                            <DropdownButton
                                title="Customize"
                                variant="secondary"
                                items={customizeItems}
                            />
                        </>
                    ) : undefined
                }
            />

            <main className="mt-[24px] lg:mt-[50px]">
                <Tabs tabs={tabs} onSelect={handleSelectTab} />

                {activeTab?.id === 'home' && (
                    <p className="mt-[14px] lg:mt-[50px]">
                        No information
                    </p>
                )}

                {activeTab?.id === 'customers' && (
                    <CustomersList onShow={handleShowCustomer} />
                )}

                {isInformation && (
                    <CustomerInformation
                        customerId={selectedCustomerId}
                        sectionToAdd={sectionToAdd}
                        onSectionAdded={handleSectionAdded}
                    />
                )}

                {activeTab?.id === 'information' && !selectedCustomerId && (
                    <p className="mt-[24px] lg:mt-[50px] lg:pl-[20px]">
                        Select a customer to view details
                    </p>
                )}
            </main>

            <SendEmailModal
                isOpen={isEmailOpen}
                onClose={handleCloseEmail}
                initialTo={initialTo}
                initialFrom={initialFrom}
            />

            <CreateLoginModal
                isOpen={isCreateLoginOpen}
                onClose={handleCloseCreateLogin}
                onSave={handleCreateSection}
            />
        </div>
    );
}
