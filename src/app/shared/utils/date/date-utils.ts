import { MatDateFormats } from "@angular/material/core";
import { EMPTY } from "../string/string-utils";

export class DateUtils {
    static formatDate(date: Date | string): string {
        if (date) {
            var d = new Date(date);

            return d.toLocaleDateString('pt-BR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        } else {
            return EMPTY;
        }
    }

    static isValidDate(date: Date | string): boolean {
        var _date = new Date(date);

        return !isNaN(_date.getTime());
    }

    static isToday(date: Date | string): boolean {
        var _date = new Date(date);
        var today = new Date();

        return _date.getDate() === today.getDate() &&
               _date.getMonth() === today.getMonth() &&
               _date.getFullYear() === today.getFullYear();
    }

    static isFutureDate(date: Date | string): boolean {
        var _date = new Date(date);
        var today = new Date();

        return _date > today;
    }

    static isPastDate(date: Date | string): boolean {
        var _date = new Date(date);
        var today = new Date();

        return _date < today;
    }

    static stringToDate(dateString: string): Date | null {
        var date = new Date(dateString);

        return isNaN(date.getTime()) ? null : date;
    }

    static dateToString(date: Date): string {
        if (!(date instanceof Date) || isNaN(date.getTime())) return EMPTY;

        return date.toISOString().split('T')[0];
    }

    static formatDateToISO(date: Date | string): string {
        if (date) {
            var d = new Date(date);
            return d.toISOString();
        } else {
            return EMPTY;
        }
    }

    static formatDateTo(date: Date, format: string): string {
        if (!(date instanceof Date) || isNaN(date.getTime())) return EMPTY;

        var pad = (n: number, size = 2) => String(n).padStart(size, '0');

        var tokens: Record<string, string> = {
            'YYYY': String(date.getFullYear()),
            'YY': String(date.getFullYear()).slice(-2),

            'MM': pad(date.getMonth() + 1),
            'M': String(date.getMonth() + 1),

            'DD': pad(date.getDate()),
            'D': String(date.getDate()),

            'HH': pad(date.getHours()),
            'H': String(date.getHours()),

            'mm': pad(date.getMinutes()),
            'm': String(date.getMinutes()),

            'ss': pad(date.getSeconds()),
            's': String(date.getSeconds())
        };

        return format.replace(/YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s/g, (match) => tokens[match]);
    }

    static toApiDateString(value: Date | string | null | undefined): string {
        if (!value) return EMPTY;
        if (value instanceof Date) {
            if (isNaN(value.getTime())) return EMPTY;
            var pad = (n: number) => String(n).padStart(2, '0');
            return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
        }
        if (typeof value === 'string') return value.split('T')[0];
        return EMPTY;
    }

    static readonly BR_DATE_FORMATS: MatDateFormats = {
        parse: {
            dateInput: 'DD/MM/YYYY',
        },
        display: {
            dateInput: 'DD/MM/YYYY',
            monthYearLabel: 'MMMM YYYY',
            dateA11yLabel: 'DD/MM/YYYY',
            monthYearA11yLabel: 'MMMM YYYY',
        }
    };
}