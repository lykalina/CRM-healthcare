import Button from '../../../shared/components/Button/Button';
import type {CertificateListItem} from "../certificatesApi.ts";

interface CertificateListProps {
    certificates: CertificateListItem[];
    isLoading: boolean;
    isError: boolean;
    isEmpty: boolean;
    onRetry: () => void;
    onShow: (id: string) => void;
}

export default function CertificateList({
                                            certificates,
                                            isLoading,
                                            isError,
                                            isEmpty,
                                            onRetry,
                                            onShow,
                                        }: CertificateListProps) {
    if (isLoading) return <p className="mt-[24px] lg:mt-[30px]">Loading...</p>;
    if (isError) {
        return (
            <div className="mt-[24px] lg:mt-[30px]">
                <p>Failed to load certificates</p>
                <Button title="Retry" onClick={onRetry} className="mt-[10px]" />
            </div>
        );
    }
    if (isEmpty) return <p className="mt-[24px] lg:mt-[30px]">No certificates</p>;

    return (
        <div className="mt-[24px] lg:mt-[20px] flex flex-col gap-[12px] lg:gap-[20px]">
            {certificates.map((cert) => (
                <div
                    key={cert.id}
                    className="bg-bg-card rounded-[10px] p-[14px] lg:p-[20px] flex flex-col sm:flex-row sm:justify-between sm:items-center gap-[10px] sm:gap-[20px] w-full"
                >
                    <span className="text-[16px] lg:text-[20px] font-semibold text-text-primary break-words min-w-0">
                        {cert.title}
                    </span>
                    <Button
                        title="Show information"
                        onClick={() => onShow(cert.id)}
                        className="self-start sm:self-auto shrink-0"
                    />
                </div>
            ))}
        </div>
    );
}