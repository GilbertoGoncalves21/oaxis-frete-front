import { Pipe, PipeTransform } from '@angular/core';
import { EMPTY } from '../../utils';

const SECONDS_IN_MINUTE = 60;
const SECONDS_IN_HOUR = 3600;
const SECONDS_IN_DAY = 86400;
const SECONDS_IN_MONTH = 2592000;
const SECONDS_IN_YEAR = 31536000;

@Pipe({
    name: 'timeAgo',
})
export class TimeAgoPipe implements PipeTransform {
    transform(value: string | Date | null | undefined): string {
        if (!value) {
            return EMPTY;
        }

        const target = value instanceof Date ? value : new Date(value);
        const targetTime = target.getTime();

        if (Number.isNaN(targetTime)) {
            return EMPTY;
        }

        const diffSeconds = Math.max(0, Math.floor((Date.now() - targetTime) / 1000));

        if (diffSeconds < SECONDS_IN_MINUTE) {
            return 'agora mesmo';
        }

        if (diffSeconds < SECONDS_IN_HOUR) {
            const minutes = Math.floor(diffSeconds / SECONDS_IN_MINUTE);
            return `há ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
        }

        if (diffSeconds < SECONDS_IN_DAY) {
            const hours = Math.floor(diffSeconds / SECONDS_IN_HOUR);
            return `há ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
        }

        if (diffSeconds < SECONDS_IN_MONTH) {
            const days = Math.floor(diffSeconds / SECONDS_IN_DAY);
            return `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
        }

        if (diffSeconds < SECONDS_IN_YEAR) {
            const months = Math.floor(diffSeconds / SECONDS_IN_MONTH);
            return `há ${months} ${months === 1 ? 'mês' : 'meses'}`;
        }

        const years = Math.floor(diffSeconds / SECONDS_IN_YEAR);
        return `há ${years} ${years === 1 ? 'ano' : 'anos'}`;
    }
}
