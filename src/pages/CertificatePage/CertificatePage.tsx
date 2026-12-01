import { useNavigate } from 'react-router-dom';
import CertificateList from './CertificateList/CertificateList';

export default function CertificatePage() {
    const navigate = useNavigate();

    const handleShow = (id: string) => {
        navigate(`/certificates/${id}`);
    };

    return (
        <div className="pb-[59px] pt-[80px] lg:pt-0">
            <header className="rounded-[10px] pt-[20px] lg:pt-[44px] pb-[28px] pl-[20px] bg-bg-card font-semibold text-[30px] text-font-accent">
                <h1>Certificates</h1>
            </header>

            <CertificateList onShow={handleShow} />
        </div>
    );
}