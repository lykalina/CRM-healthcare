
import { useCustomerInformationViewModel } from './useCustomerInformationViewModel';
import InfoCard from '../../../shared/components/InfoCard/InfoCard';
import Section from '../../../shared/components/Section/Section';
import type { CreatedSection } from '../../../shared/components/CreateLoginModal/useCreateLoginViewModel';

interface CustomerInformationProps {
    customerId: string;
    sectionToAdd: CreatedSection | null;
    onSectionAdded: () => void;
}

export default function CustomerInformation({
                                                customerId,
                                                sectionToAdd,
                                                onSectionAdded,
                                            }: CustomerInformationProps) {
    const customer = useCustomerInformationViewModel(
        customerId,
        sectionToAdd,
        onSectionAdded
    );

    if (customer.isLoading) {
        return <p className="mt-[24px] lg:mt-[50px]">Loading...</p>;
    }

    if (customer.isError) {
        return (
            <div className="mt-[24px] lg:mt-[50px]">
                <p>Failed to load customer</p>
                <button
                    type="button"
                    onClick={customer.refetch}
                    className="mt-[10px] text-font-accent underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!customer.information || !customer.master || !customer.description) {
        return <p className="mt-[24px] lg:mt-[50px]">No information</p>;
    }

    return (
        <>
            <div className="mt-[24px] lg:mt-[50px] mb-[40px] lg:mb-[55px] grid grid-cols-1 lg:grid-cols-2 gap-[20px] lg:gap-[50px]">
                <InfoCard
                    infoCard={customer.information}
                    onSave={customer.handleSaveInformation}
                />

                <InfoCard
                    infoCard={customer.master}
                    onSave={customer.handleSaveMaster}
                />
            </div>

            <div className="flex flex-col gap-[30px] lg:gap-[40px]">
                {customer.sections.map((section) => (
                    <Section
                        key={section.id}
                        title={section.title}
                        tabs={section.tabs}
                        info={section.info}
                        customerId={customerId}
                        storageId={
                            section.id === 'default'
                                ? customerId
                                : `${customerId}-${section.id}`
                        }
                    />
                ))}
            </div>
        </>
    );
}
