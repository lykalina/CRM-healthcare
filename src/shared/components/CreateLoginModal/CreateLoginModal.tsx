
import Modal from '../Modal/Modal';
import Section from '../Section/Section';
import Button from '../Button/Button';
import { useCreateLoginViewModel } from './useCreateLoginViewModel';
import type { CreatedSection } from './useCreateLoginViewModel';

interface CreateLoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (section: CreatedSection) => void;
}

export default function CreateLoginModal({
                                             isOpen,
                                             onClose,
                                             onSave,
                                         }: CreateLoginModalProps) {
    const {
        tabs,
        info,
        setInfo,
        handleSave,
    } = useCreateLoginViewModel(onSave, isOpen);

    const handleSaveAndClose = () => {
        handleSave();
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} type="secondary">
            <div className="flex flex-col gap-[16px]">
                <Section
                    title="Description"
                    tabs={tabs}
                    info={info}
                    customerId="create-login"
                    saveMode="external"
                    onInfoChange={setInfo}
                />

                <div className="flex justify-end gap-[12px]">
                    <Button
                        title="Cancel"
                        icon={false}
                        onClick={onClose}
                    />

                    <Button
                        title="Save"
                        icon={false}
                        onClick={handleSaveAndClose}
                    />
                </div>
            </div>
        </Modal>
    );
}
