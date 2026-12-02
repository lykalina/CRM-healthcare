import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import { useSendEmailViewModel } from './useSendEmailViewModel';

interface SendEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialTo: string;
    initialFrom: string;
}

export default function SendEmailModal({ isOpen, onClose, initialTo, initialFrom }: SendEmailModalProps) {
    const vm = useSendEmailViewModel(initialTo, initialFrom, isOpen);

    const handleSend = () => {
        vm.handleSend(onClose);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Send email">
            <div className="flex flex-col gap-[16px]">
                <label className="flex flex-col gap-[6px]">
                    <span className="text-[14px] text-text-secondary">To</span>
                    <p className="border border-bg-border rounded px-3 py-2 text-text-primary bg-bg-primary">
                        {vm.to || '—'}
                    </p>
                </label>

                <label className="flex flex-col gap-[6px]">
                    <span className="text-[14px] text-text-secondary">From</span>
                    <p className="border border-bg-border rounded px-3 py-2 text-text-primary bg-bg-primary">
                        {vm.from || '—'}
                    </p>
                </label>

                <label className="flex flex-col gap-[6px]">
                    <span className="text-[14px] text-text-secondary">Message</span>
                    <textarea
                        value={vm.message}
                        onChange={(e) => vm.setMessage(e.target.value)}
                        rows={5}
                        className="border border-bg-border rounded px-3 py-2 resize-none"
                    />
                </label>

                {vm.showError && (
                    <p className="text-red-500 text-[13px]">Please fill in all fields</p>
                )}

                <div className="flex justify-end gap-[12px]">
                    <Button title="Cancel" icon={false} onClick={onClose} />
                    <Button title={vm.isSending ? 'Sending...' : 'Send'} icon={false} onClick={handleSend} />
                </div>
            </div>
        </Modal>
    );
}