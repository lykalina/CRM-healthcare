import InfoCard from '../../../shared/components/InfoCard/InfoCard';
import Button from '../../../shared/components/Button/Button';
import DropdownButton from '../../../shared/components/DropdownButton/DropdownButton';
import { useCertificateDetailViewModel } from './useCertificateDetailViewModel';
import SocialIcon from '../../../shared/icons/SocialIcon/SocialIcon';
import CollapsibleSection from '../../../shared/components/CollapsibleSection/CollapsibleSection';
import Chat from '../Chat/Chat';
import PageHeader from '../../../shared/components/PageHeader/PageHeader';

export default function CertificateDetail() {
    const {
        certificateId,
        certificate,
        infoCard,
        isLoading,
        isError,
        refetch,
        activeDetailTab,
        activeSections,
        handleSaveInfo,
        handleClose,
        handleTabChange,
    } = useCertificateDetailViewModel();

    if (!certificateId) {
        return <p className="mt-[24px] pl-[20px]">Certificate not found</p>;
    }

    if (isLoading) {
        return <p className="mt-[24px] pl-[20px]">Loading...</p>;
    }

    if (isError || !certificate || !infoCard) {
        return (
            <div className="mt-[24px] pl-[20px]">
                <p>Failed to load certificate</p>
                <button
                    onClick={refetch}
                    className="mt-[8px] text-font-accent underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-[24px] lg:gap-[32px] pb-[59px] pt-[80px] lg:pt-0 text-font-primary">
            <PageHeader
                title={`Certificate: ${certificate.title}`}
                withCard
                actions={
                    <>
                        <Button title="Close" onClick={handleClose} />
                        <DropdownButton title="Operations" variant="primary" items={[]} />
                    </>
                }
            />

            <div className="grid grid-cols-1 xl:grid-cols-[479px_1fr] gap-[20px] lg:gap-[24px] items-start">
                <InfoCard infoCard={infoCard} onSave={handleSaveInfo} />

                <div className="flex flex-col gap-[20px] max-w-[1180px]">
                    <div className="bg-bg-card rounded-[10px] overflow-hidden">
                        <div className="bg-[#A5A6F6] text-white text-[22px] lg:text-[28px] font-bold px-[20px] py-[16px]">
                            {certificate.status.label}
                        </div>
                        <div className="p-[20px]">
                            <div className="flex items-center gap-[12px] mb-[16px]">
                                <span className="text-[20px] font-semibold text-text-primary">
                                    {certificate.status.stepsTab}
                                </span>
                                <SocialIcon type="telegram" />
                                <SocialIcon type="messenger" />
                                <SocialIcon type="phone" />
                            </div>
                            <Chat
                                chatId={certificate.id}
                                initialMessage={certificate.status.note.text}
                            />
                        </div>
                    </div>

                    <div className="bg-bg-card rounded-[10px] overflow-hidden">
                        <div className="flex border-b border-bg-border overflow-x-auto overflow-y-hidden">
                            {certificate.details.tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={handleTabChange(tab.id)}
                                    className={`whitespace-nowrap px-[20px] py-[14px] text-[15px] font-medium border-b-2 -mb-[1px] transition-colors text-font-primary cursor-pointer ${
                                        activeDetailTab === tab.id
                                            ? 'border-b-bg-border'
                                            : 'border-transparent'
                                    }`}
                                >
                                    {tab.title}
                                </button>
                            ))}
                        </div>

                        <div className="p-[20px] flex flex-col gap-[20px]">
                            {activeSections.length > 0 ? (
                                activeSections.map((section) => (
                                    <CollapsibleSection
                                        key={section.id}
                                        title={section.title}
                                        defaultOpen={section.type === 'text'}
                                    >
                                        <div className="bg-bg-primary rounded-[10px] p-[16px] text-[15px] text-text-primary whitespace-pre-line">
                                            {section.content || 'No information'}
                                        </div>
                                    </CollapsibleSection>
                                ))
                            ) : (
                                <p className="text-text-secondary">No information</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}