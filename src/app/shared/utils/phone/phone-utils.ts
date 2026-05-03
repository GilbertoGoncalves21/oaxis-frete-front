const BRAZIL_COUNTRY_CODE = '55';

export class PhoneUtils {
    static onlyDigits(value: string | number | null | undefined): string {
        return String(value ?? '').replace(/\D/g, '');
    }

    static toNationalDigits(value: string | number | null | undefined): string {
        const digits = this.onlyDigits(value);

        if (digits.startsWith(BRAZIL_COUNTRY_CODE) && digits.length > 11) {
            return digits.slice(BRAZIL_COUNTRY_CODE.length);
        }

        return digits;
    }

    static toBrazilWhatsappDigits(value: string | number | null | undefined): string {
        const digits = this.toNationalDigits(value);
        return digits ? `${BRAZIL_COUNTRY_CODE}${digits}` : '';
    }

    static toWhatsappLink(value: string | number | null | undefined): string {
        return `https://wa.me/${this.toBrazilWhatsappDigits(value)}`;
    }

    static displayWhatsapp(value: string | number | null | undefined): string {
        const digits = this.toNationalDigits(value);

        if (digits.length === 11) {
            return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        }

        if (digits.length === 10) {
            return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        }

        return digits;
    }
}
