
const isEmpty = (value: string) => value.trim() === '';

const NAME_RE = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s.'-]*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{10,}$/;
const PHONE_DIGITS_RE = /^\d{10}$/;
const WEBSITE_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/;
const LEAD_ID_RE = /^NO\d/;
const ADDRESS_RE = /^[^,]+,\s*[^,]+,\s*[^,]+$/;
const BOARD_LINE_RE = /^\d{10}$/;

const EXTERNAL_NUMBER_RE = /^CPP - \d{2}\/\d{2}\/\d{4}$/;
const NUMBER_RE = /^\d{4}\/Cert - \d{3}$/;
const DATE_RE = /^\d{2}\/\d{2}\/\d{4}$/;

const isValidDate = (value: string): boolean => {
    if (!DATE_RE.test(value)) return false;

    const [day, month, year] = value.split('/').map(Number);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
};

export function validateInfoValue(rowId: string, value: string): string | null {
    if (isEmpty(value)) return 'This field is required';

    if (/^[\s\-.,:;!?'"()[\]{}]+$/.test(value)) {
        return 'Please enter a valid value';
    }

    switch (rowId) {
        case 'name':
        case 'contactName':
        case 'position':
        case 'city':
        case 'state':
        case 'type':
        case 'status':
        case 'account':
        case 'contact':{
            if (!NAME_RE.test(value)) return 'Only letters are allowed';
            if (value.trim().length < 2) return 'Too short';
            return null;
        }

        case 'companyName': {
            if (value.trim().length < 2) return 'Too short';
            return null;
        }

        case 'email': {
            if (!EMAIL_RE.test(value)) return 'Please enter a valid email';
            return null;
        }

        case 'phone':
        case 'additionalPhone': {
            if (!PHONE_RE.test(value)) return 'Please enter a valid phone number';
            const digits = value.replace(/\D/g, '');
            if (!PHONE_DIGITS_RE.test(digits)) return 'Phone must contain 10 digits';
            return null;
        }

        case 'boardLine': {
            if (!BOARD_LINE_RE.test(value)) return 'Board line must contain 10 digits';
            return null;
        }

        case 'website': {
            if (!WEBSITE_RE.test(value)) return 'Please enter a valid website';
            return null;
        }

        case 'externalNumber': {
            if (!EXTERNAL_NUMBER_RE.test(value) || !isValidDate(value.slice(6))) {
                return 'Format must be CPP - DD/MM/YYYY';
            }
            return null;
        }

        case 'number': {
            if (!NUMBER_RE.test(value)) return 'Format must be YYYY/Cert - NNN';
            return null;
        }

        case 'date':
        case 'validTo': {
            if (!isValidDate(value)) {
                return 'Date must be in format DD/MM/YYYY';
            }
            return null;
        }

        case 'leadId': {
            if (!LEAD_ID_RE.test(value)) return 'Lead ID must start with NO and contain digits';
            return null;
        }

        case 'address': {
            if (!ADDRESS_RE.test(value)) {
                return 'Address must be in format: street, city, state zip';
            }
            return null;
        }

        default:
            return null;
    }
}


export function isOnlyPunctuation(value: string): boolean {
    return /^[\s\-.,:;!?'"()[\]{}]+$/.test(value);
}

export function hasLetters(value: string): boolean {
    return /[A-Za-zА-Яа-яЁё]/.test(value);
}

export function todayISO(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function toInputDate(value: string): string {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function toDisplayDate(value: string): string {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return value;
        const day = String(d.getDate()).padStart(2, '0');
        const mon = d.toLocaleString('en-US', { month: 'short' });
        return `${day} ${mon}, ${d.getFullYear()}`;
    }
    return value;
}

