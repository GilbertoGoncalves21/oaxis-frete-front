import { Injectable } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';

@Injectable()
export class BrDateAdapter extends NativeDateAdapter {

    override parse(value: any): Date | null {
        if (typeof value === 'string' && value.trim()) {
            const brPattern = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
            const match = value.trim().match(brPattern);

            if (match) {
                const day   = parseInt(match[1], 10);
                const month = parseInt(match[2], 10) - 1;
                const year  = parseInt(match[3], 10);
                const date  = new Date(year, month, day);

                if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
                    return date;
                }

                return null;
            }
        }

        return super.parse(value);
    }

    override format(date: Date, displayFormat: any): string {
        if (!this.isValid(date)) {
            throw Error('BrDateAdapter: Cannot format invalid date.');
        }

        const pad = (n: number) => String(n).padStart(2, '0');

        if (displayFormat === 'DD/MM/YYYY' || (displayFormat && displayFormat.dateInput === 'DD/MM/YYYY')) {
            return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
        }

        if (displayFormat === 'MMMM YYYY' || (displayFormat && displayFormat.monthYearLabel)) {
            return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        }

        return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    }
}
