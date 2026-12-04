import { useNavigate } from 'react-router-dom';
import CertificateList from './CertificateList/CertificateList';
import PageHeader from "../../shared/components/PageHeader/PageHeader.tsx";

export default function CertificatePage() {
    const navigate = useNavigate();

    const handleShow = (id: string) => {
        navigate(`/certificates/${id}`);
    };

    return (
        <div className="pb-[59px] pt-[80px] lg:pt-0">
            <PageHeader title="Certificates" withCard={true}/>

            <CertificateList onShow={handleShow} />
        </div>
    );
}