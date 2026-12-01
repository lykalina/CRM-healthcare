import Tabs from '../../shared/components/Tabs/Tabs';
import CustomersList from './CustomersList/CustomersList';
import CustomerInformation from './CustomerInformation/CustomerInformation';
import { useHomeTabsViewModel } from './useHomeTabsViewModel';
import { useSelectedCustomerViewModel } from './useSelectedCustomerViewModel';
import PageHeader from '../../shared/components/PageHeader/PageHeader';

export default function HomePage() {
    const { tabs, activeTab, handleSelectTab } = useHomeTabsViewModel();

    const { selectedCustomerId, handleShowCustomer } = useSelectedCustomerViewModel({
        onNavigateToInformation: () => handleSelectTab('information'),
    });

    return (
        <div className="font-text overscroll-x-none min-h-screen pb-[28px] pt-[60px] lg:pt-[50px]">
            <PageHeader
                title={activeTab?.title ?? ''}
                subtitle={
                    selectedCustomerId && activeTab?.id === 'information' ? (
                        <>Customer ID: <span>{selectedCustomerId}</span></>
                    ) : undefined
                }
            />

            <main className="mt-[24px] lg:mt-[50px]">
                <Tabs tabs={tabs} onSelect={handleSelectTab} />

                {activeTab?.id === 'home' && (
                    <p className="mt-[14px] lg:mt-[50px]">No information</p>
                )}

                {activeTab?.id === 'customers' && (
                    <CustomersList onShow={handleShowCustomer} />
                )}

                {activeTab?.id === 'information' && selectedCustomerId && (
                    <CustomerInformation customerId={selectedCustomerId} />
                )}

                {activeTab?.id === 'information' && !selectedCustomerId && (
                    <p className="mt-[24px] lg:mt-[50px] lg:pl-[20px]">
                        Select a customer to view details
                    </p>
                )}
            </main>
        </div>
    );
}